-- Восстановление RPC public.get_arina_done() (Supabase, проект lzxcmrlubhjfdhtqvqzt).
-- Зачем: сайты учеников (shared/hw-lock.js, */send.js) спрашивают «что уже отправлено»
-- без пароля учителя. Сейчас функция отсутствует → POST /rest/v1/rpc/get_arina_done = 404,
-- и отметки «выполнено» видны только в браузере ученика, а не с любого устройства.
--
-- Как запустить: Supabase Dashboard → SQL Editor → вставить весь скрипт → Run (роль postgres).
-- Скрипт сам находит таблицу отправок (public.* с колонками test_id и test_title —
-- та, куда пишет существующая submit_arina_homework) и создаёт функцию над ней.
-- Имя таблицы в репозитории не задокументировано, поэтому оно определяется при установке.
--
-- Что возвращает функция: массив {test_id, test_title} — ровно то, что ждут клиенты:
--   hw-lock.js: idOf = row.test_id, заголовок = row.test_title;
--   send.js remoteSent: row.test_id === '<префикс ученика>:<страница>'.
-- Ответы и баллы НЕ возвращаются (приватность): только идентификаторы и заголовки работ.

-- ---------------------------------------------------------------------------
-- 0) Необязательная диагностика (выполнить отдельно, если скрипт не нашёл таблицу):
--    select pg_get_functiondef(oid) from pg_proc
--     where proname in ('submit_arina_homework', 'get_arina_homework');
--    select table_name, column_name from information_schema.columns
--     where table_schema = 'public' and column_name in ('test_id', 'test_title')
--     order by table_name, column_name;
-- ---------------------------------------------------------------------------

-- 1) Создать функцию над найденной таблицей отправок.
do $$
declare
  t text;
begin
  select c.table_name into t
    from information_schema.columns c
   where c.table_schema = 'public'
     and c.column_name = 'test_id'
     and exists (select 1 from information_schema.columns c2
                  where c2.table_schema = c.table_schema
                    and c2.table_name = c.table_name
                    and c2.column_name = 'test_title')
   order by (c.table_name like '%submission%') desc,
            (c.table_name like '%homework%') desc,
            (c.table_name like '%result%') desc,
            c.table_name
   limit 1;

  if t is null then
    raise exception 'Не найдена таблица отправок (public.* с колонками test_id и test_title). '
                    'Выполните диагностический запрос из шага 0 и подставьте имя таблицы вручную.';
  end if;

  execute format($f$
    create or replace function public.get_arina_done()
    returns table(test_id text, test_title text)
    language sql
    security definer
    set search_path = public
    as $fn$
      select s.test_id, max(s.test_title) as test_title
        from public.%I s
       where coalesce(s.test_id, '') <> ''
       group by s.test_id
       order by s.test_id
    $fn$
  $f$, t);

  raise notice 'public.get_arina_done() создана над таблицей public.%', t;
end $$;

-- 2) Доступ для сайтов (anon-ключ опубликован в коде сайта; пароля учителя не требует).
grant execute on function public.get_arina_done() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3) Проверка после установки:
--    select * from public.get_arina_done() limit 10;
--    REST: POST https://lzxcmrlubhjfdhtqvqzt.supabase.co/rest/v1/rpc/get_arina_done
--          headers: apikey/Authorization = anon-ключ, Content-Type: application/json
--          body: {}   → ожидался 200 и массив строк (раньше 404).
--
-- Примечания:
-- * security definer обходит RLS так же, как существующие submit/get_arina_homework;
--   права на саму таблицу у anon не выдаются.
-- * Клиентский fallback (shared/hw-lock.js, hw-rpc-missing.v1) кеширует отсутствие RPC
--   на 10 минут: после установки первая же проба вернёт 200, и консоли станут чистыми.
-- * Дубликаты test_id схлопываются (group by), частичные отправки '~pN' возвращаются как есть —
--   их разбирает клиент (hw-lock.js, PART).
-- ---------------------------------------------------------------------------