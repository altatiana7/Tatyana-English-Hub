-- ОТКАТ установки public.get_arina_done() (Supabase SQL Editor, роль postgres).
-- Возвращает состояние «функции нет»: POST /rest/v1/rpc/get_arina_done снова 404,
-- клиентский graceful-fallback (shared/hw-lock.js, hw-rpc-missing.v1, TTL 10 мин)
-- продолжает работать по локальным отметкам браузера.
-- Данные НЕ затрагиваются: таблица отправок, submit_arina_homework и get_arina_homework
-- остаются без изменений; удаляется только созданная функция чтения.

drop function if exists public.get_arina_done();

-- Проверка после отката:
--   select count(*) from pg_catalog.pg_proc where proname = 'get_arina_done';  -- ожидалось 0
-- Повторная установка: docs/supabase-get-arina-done.sql.