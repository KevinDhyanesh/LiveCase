-- Fix: two drafts publishing the same new case id at the same moment could both pass the
-- ownership check (FOR UPDATE locks nothing when the row doesn't exist yet). Serialise per case id
-- with a transaction-scoped advisory lock, and refuse ids already in the catalog without a factory seed
-- (hand-built cases).

create or replace function public.livecase_publish_case(
  p_draft_id uuid,
  p_case_id text,
  p_title text,
  p_company text,
  p_case_type text,
  p_seed jsonb
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  perform pg_advisory_xact_lock(hashtext('livecase_publish:' || p_case_id));

  select draft_id into v_owner from public.case_seeds where case_id = p_case_id;
  if found then
    if v_owner <> p_draft_id then
      raise exception 'case id % is already published', p_case_id using errcode = '23505';
    end if;
  elsif exists (select 1 from public.cases where id = p_case_id) then
    raise exception 'case id % is already in the catalog', p_case_id using errcode = '23505';
  end if;

  insert into public.cases (id, title, company, case_type)
  values (p_case_id, p_title, p_company, p_case_type)
  on conflict (id) do update set title = excluded.title, company = excluded.company, case_type = excluded.case_type;

  insert into public.case_seeds (case_id, seed, draft_id)
  values (p_case_id, p_seed, p_draft_id)
  on conflict (case_id) do update set seed = excluded.seed, published_at = now();

  update public.case_drafts
  set status = 'published', case_id = p_case_id, seed_json = jsonb_pretty(p_seed),
      published_at = now(), updated_at = now()
  where id = p_draft_id;
end;
$$;

revoke execute on function public.livecase_publish_case(uuid, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.livecase_publish_case(uuid, text, text, text, text, jsonb) to service_role;
