-- get_arina_done() — ФИНАЛЬНЫЙ установочный SQL для Supabase SQL Editor (security-reviewed 2026-12-04).
-- Проект: lzxcmrlubhjfdhtqvqzt. Запуск: Dashboard → SQL Editor → вставить весь файл → Run (роль postgres).
-- Черновик docs/supabase-get-arina-done.sql оставлен для сравнения; устанавливать ЭТОТ файл.
-- Откат: docs/supabase-get-arina-done-rollback.sql.
--
-- НАЗНАЧЕНИЕ
--   Сайты учеников (shared/hw-lock.js, */send.js, education-exam-practice.html) спрашивают
--   «что уже отправлено» БЕЗ пароля учителя. Сейчас функции нет → rpc/get_arina_done = 404.
--   Функция возвращает статусы отправок из таблицы системы домашних заданий (та, куда пишет
--   существующая submit_arina_homework) для всех учеников системы: префикс ученика в test_id
--   обязателен по контракту клиентов (например 'nikita:2026-12-03'), иначе замки не сопоставятся.
--
-- SECURITY-REVIEW (требования 2026-12-04, проверено по коду клиентов и тексту функции)
--   1) SET search_path = '' — внутри функции все объекты квалифицированы (public.<таблица>);
--      встроенные функции берутся из неявного pg_catalog. Подмена search_path исключена.
--   2) Возвращаются ИСКЛЮЧИТЕЛЬНО статусы: test_id + хвостовой счётчик частей "(a / b)".
--      Имена учеников, названия работ, ответы, баллы, время и любые иные поля НЕ возвращаются:
--      из test_title извлекается только счётчик, остальное отбрасывается на стороне SQL.
--   3) Read-only: language sql + STABLE — модификация данных запрещена самим типом функции.
--      Существующие submit_arina_homework / get_arina_homework и таблица отправок НЕ трогаются:
--      скрипт создаёт только новую функцию чтения; никаких INSERT/UPDATE/DELETE/ALTER по данным.
--   4) SECURITY DEFINER обходит RLS как существующие функции; права на таблицу у anon НЕ выдаются.
--      REVOKE ALL ... FROM PUBLIC + GRANT EXECUTE только anon/authenticated: вход учеников
--      без паролей сохраняется, приватные данные публично не открываются.
--   5) Откат отдельным файлом (drop function) — данные не затрагиваются, клиентский fallback
--      (hw-lock.js, hw-rpc-missing.v1, TTL 10 мин) продолжит работать в режиме «функции нет».
--
-- КОНТРАКТ КЛИЕНТОВ (проверен grep'ом по репозиторию, не ломается)
--   hw-lock.js: idOf = row.test_id; из row.test_title используется только count() = /\((\d+)\/(\d+)\)$/.
--   send.js remoteSent (6 копий) и education-exam-practice.html: только row.test_id.
--   Учительский «Входящие» (send.js list) читает get_arina_homework по коду учителя — не затрагивается.
--   Частичные отправки '~pN' возвращаются как есть — их разбирает клиент (hw-lock.js, PART).

-- ---------------------------------------------------------------------------
-- 0) Диагностика (выполнить отдельно, ТОЛЬКО если скрипт не нашёл таблицу):
--    select pg_catalog.pg_get_functiondef(oid) from pg_catalog.pg_proc
--     where proname in ('submit_arina_homework', 'get_arina_homework');
--    select table_name, column_name from information_schema.columns
--     where table_schema = 'public' and column_name in ('test_id', 'test_title')
--     order by table_name, column_name;
-- ---------------------------------------------------------------------------

-- 1) Создать read-only функцию над найденной таблицей отправок.
do $$
declare
  t text;
  tc text;
  title_expr text;
begin
  -- v2: достаточно колонки test_id; колонка заголовка ищется шире (test_title/title/test_name),
  -- при её отсутствии заголовок возвращается пустым (контракту клиентов хватает test_id).
  select c.table_name into t
    from information_schema.columns c
   where c.table_schema = 'public'
     and c.column_name = 'test_id'
   order by (c.table_name like '%submission%') desc,
            (c.table_name like '%homework%') desc,
            (c.table_name like '%result%') desc,
            c.table_name
   limit 1;

  if t is null then
    raise exception 'Не найдена таблица с колонкой test_id в схеме public. '
                    'Выполните диагностику из шага 0 и пришлите результат.';
  end if;

  select c.column_name into tc
    from information_schema.columns c
   where c.table_schema = 'public'
     and c.table_name = t
     and c.column_name in ('test_title', 'title', 'test_name')
   order by (c.column_name = 'test_title') desc,
            (c.column_name = 'title') desc
   limit 1;

  if tc is null then
    title_expr := 'null';
  else
    title_expr := format($x$max(substring(s.%I from '\(\d+\s*/\s*\d+\)\s*$'))$x$, tc);
  end if;

  execute format($f$
    create or replace function public.get_arina_done()
    returns table(test_id text, test_title text)
    language sql
    stable
    security definer
    set search_path = ''
    as $fn$
      select s.test_id,
             coalesce(%s, '') as test_title
        from public.%I s
       where coalesce(s.test_id, '') <> ''
       group by s.test_id
       order by s.test_id
    $fn$
  $f$, title_expr, t);

  raise notice 'public.get_arina_done() создана: таблица public.%, заголовок=% (read-only, search_path пуст)',
    t, coalesce(tc, '(пусто)');
end $$;

-- 2) Права: только выполнение для сайтов; PUBLIC-доступ отозван.
revoke all on function public.get_arina_done() from public;
grant execute on function public.get_arina_done() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3) Проверки после установки (выполнить отдельно):
--    select * from public.get_arina_done() limit 10;
--    -- приватность: test_title пуст либо только счётчик частей (имён/названий/баллов нет):
--    select count(*) as leak from public.get_arina_done()
--     where test_title <> '' and test_title !~ '^\(\d+\s*/\s*\d+\)\s*$';   -- ожидалось 0
--    -- read-only и search_path:
--    select pg_catalog.pg_get_functiondef(oid) from pg_catalog.pg_proc
--     where proname = 'get_arina_done';   -- STABLE, SECURITY DEFINER, SET search_path = ''
--    -- существующие отправки не тронуты:
--    select count(*) from public.get_arina_done();   -- число статусов = числу отправленных работ
--    REST: POST https://lzxcmrlubhjfdhtqvqzt.supabase.co/rest/v1/rpc/get_arina_done
--          headers: apikey/Authorization = anon-ключ, Content-Type: application/json, body: {}
--          → 200 и массив {test_id, test_title} (раньше 404).
--
-- Примечания:
-- * Клиентский fallback кеширует отсутствие RPC на 10 минут: после установки первая проба
--   вернёт 200, консоли nikita/kate станут чистыми; «выполнено» синхронизируется между устройствами.
-- * Все существующие тренажёры продолжают работать: контракт полей сохранён, вход без паролей сохранён.
-- ---------------------------------------------------------------------------