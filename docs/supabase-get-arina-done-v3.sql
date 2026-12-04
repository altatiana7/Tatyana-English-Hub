-- get_arina_done: установочный SQL v3 (рабочий). Выполнен в Supabase SQL Editor
-- проекта lzxcmrlubhjfdhtqvqzt 2026-12-04; проверено в тот же день:
--   POST https://lzxcmrlubhjfdhtqvqzt.supabase.co/rest/v1/rpc/get_arina_done  body {}
--     → HTTP 200, 213 строк {test_id, test_title};
--   приватность: privacyLeak = 0 — непустые test_title только вида "(a / b)"
--     (хвостовой счётчик частей), никаких ответов, баллов и персональных данных;
--   живые nikita-homework/ и kate-english-hub/: RPC-ошибок 0, бейджи hw-lock на месте,
--     0 ошибок JS, флаг негативного кэша hw-rpc-missing.v1 не ставится.
--
-- Чем v3 отличается от v2 (docs/supabase-get-arina-done-final.sql, main 220e5e1e):
--   v2 искал таблицу отправок ТОЛЬКО в схеме public — таблица лежит вне public,
--   поэтому CREATE прерывался исключением и функция не создавалась (RPC оставался 404).
--   v3 ищет колонку test_id во ВСЕХ схемах кроме системных, приводит значения к text
--   (::text) и переживает отсутствие колонки заголовка (тогда test_title = '').
--
-- Контракт клиентов (не менять без синхронной правки сайтов):
--   shared/hw-lock.js: row.test_id целиком; из row.test_title берётся только
--     хвостовой счётчик /\((\d+)\s*\/\s*(\d+)\)\s*$/;
--   send.js (remoteSent, 6 копий) и education-exam-practice.html: только row.test_id;
--   префикс ученика в test_id обязателен (maya:, nikita:, katya-ege:, rita-ege:, gabi:,
--     timofey:), беспрефиксные id — legacy-отправки Тимофея и общие тренажёры.
--
-- Безопасность:
--   только чтение (language sql STABLE, никаких insert/update/delete);
--   security definer + set search_path = '' (защита от подмены схемы поиска);
--   возвращаются ИСКЛЮЧИТЕЛЬНО статусы: test_id + счётчик "(a / b)";
--   revoke all from public, grant execute только anon и authenticated;
--   существующие функции (submit_arina_homework, get_arina_homework, get_given_homework,
--     give_homework, revoke_homework) и таблицы не изменяются;
--   вход учеников без паролей и отправки домашек не затрагиваются.
--
-- Откат: docs/supabase-get-arina-done-rollback.sql
--   drop function if exists public.get_arina_done();
--
-- Повторный запуск безопасен: create or replace + идемпотентные grant/revoke.

do $$
declare
  sch text; tab text; tc text; title_expr text;
begin
  select c.table_schema, c.table_name into sch, tab
    from information_schema.columns c
   where c.table_schema not in ('pg_catalog','information_schema')
     and c.column_name = 'test_id'
   order by (c.table_schema = 'public') desc,
            (c.table_name like '%submission%') desc,
            (c.table_name like '%homework%') desc,
            (c.table_name like '%result%') desc,
            c.table_schema, c.table_name
   limit 1;
  if tab is null then
    raise exception 'Ни в одной схеме нет колонки test_id. Пришлите скриншот Results запроса fn_exists/cols.';
  end if;

  select c.column_name into tc
    from information_schema.columns c
   where c.table_schema = sch and c.table_name = tab
     and c.column_name in ('test_title','title','test_name')
   order by (c.column_name = 'test_title') desc, (c.column_name = 'title') desc
   limit 1;
  if tc is null then
    title_expr := '''''';
  else
    title_expr := format('max(substring(s.%I::text from %L))', tc, '\(\d+\s*/\s*\d+\)\s*$');
  end if;

  execute format($f$
    create or replace function public.get_arina_done()
    returns table(test_id text, test_title text)
    language sql stable security definer set search_path = ''
    as $fn$
      select s.test_id::text, coalesce(%s, '') as test_title
        from %I.%I s
       where coalesce(s.test_id::text, '') <> ''
       group by s.test_id
       order by 1
    $fn$
  $f$, title_expr, sch, tab);

  raise notice 'public.get_arina_done() создана: таблица %.%, заголовок=% (read-only, search_path пуст)',
    sch, tab, coalesce(tc, '(пусто)');
end $$;

revoke all on function public.get_arina_done() from public;
grant execute on function public.get_arina_done() to anon, authenticated;
