-- Atomic writes for case sessions. Each function runs in one transaction, so a turn is either
-- fully saved (messages + stage + maths + exhibits) or not saved at all.
-- Only the server (service_role / secret key) may call them.

create or replace function public.livecase_create_session(
  p_user_id uuid,
  p_case_id text,
  p_checkpoints jsonb,
  p_opening_role text,
  p_opening_text text
) returns table (id uuid, started_at timestamptz)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_started timestamptz;
begin
  insert into public.case_sessions (user_id, case_id, stage, released, checkpoints)
  values (p_user_id, p_case_id, 'clarify', '{}', p_checkpoints)
  returning case_sessions.id, case_sessions.started_at into v_id, v_started;

  insert into public.case_messages (session_id, user_id, seq, role, text)
  values (v_id, p_user_id, 0, p_opening_role, p_opening_text);

  return query select v_id, v_started;
end;
$$;

-- Saves one turn. p_expected_saved is how many messages the server had loaded; if another
-- request saved in between, the count differs and the save is refused (SQLSTATE 40001),
-- so two tabs can never interleave or silently drop messages.
create or replace function public.livecase_save_turn(
  p_session_id uuid,
  p_user_id uuid,
  p_expected_saved integer,
  p_messages jsonb,
  p_stage text,
  p_released text[],
  p_checkpoints jsonb
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_count integer;
begin
  -- Lock the session row so concurrent saves for the same session queue up.
  perform 1 from public.case_sessions
    where case_sessions.id = p_session_id and case_sessions.user_id = p_user_id
    for update;
  if not found then
    raise exception 'session not found' using errcode = 'P0002';
  end if;

  select count(*) into v_count from public.case_messages where session_id = p_session_id;
  if v_count <> p_expected_saved then
    raise exception 'session changed since it was loaded' using errcode = '40001';
  end if;

  insert into public.case_messages (session_id, user_id, seq, role, text)
  select p_session_id, p_user_id, p_expected_saved + (m.ord - 1)::integer, m.value->>'role', m.value->>'text'
  from jsonb_array_elements(p_messages) with ordinality as m(value, ord);

  update public.case_sessions
  set stage = p_stage,
      released = p_released,
      checkpoints = p_checkpoints,
      updated_at = now(),
      ended_at = case when p_stage = 'done' then coalesce(ended_at, now()) else ended_at end
  where id = p_session_id;
end;
$$;

revoke execute on function public.livecase_create_session(uuid, text, jsonb, text, text) from public, anon, authenticated;
revoke execute on function public.livecase_save_turn(uuid, uuid, integer, jsonb, text, text[], jsonb) from public, anon, authenticated;
grant execute on function public.livecase_create_session(uuid, text, jsonb, text, text) to service_role;
grant execute on function public.livecase_save_turn(uuid, uuid, integer, jsonb, text, text[], jsonb) to service_role;
