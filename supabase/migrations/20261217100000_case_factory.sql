-- Case factory: drafts and published case seeds. Both hold the answer key, so browsers get
-- no access at all (RLS on, no policies, grants revoked). Only the server (secret key) reads/writes.

create table public.case_drafts (
  id uuid primary key default gen_random_uuid(),
  case_id text,
  status text not null default 'draft' check (status in ('draft','published')),
  seed_json text not null check (char_length(seed_json) <= 200000),
  source_doc text not null,
  source_url text not null,
  source_text text not null check (char_length(source_text) <= 60000),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create index case_drafts_updated_idx on public.case_drafts (updated_at desc);
create index case_drafts_created_by_idx on public.case_drafts (created_by);

create table public.case_seeds (
  case_id text primary key references public.cases(id),
  seed jsonb not null,
  draft_id uuid not null references public.case_drafts(id),
  published_at timestamptz not null default now()
);
create index case_seeds_draft_idx on public.case_seeds (draft_id);

alter table public.case_drafts enable row level security;
alter table public.case_seeds enable row level security;
revoke all on public.case_drafts, public.case_seeds from anon, authenticated;

-- Publish in one transaction: catalog row + seed + draft status. Refuses (SQLSTATE 23505)
-- if another draft already published this case id.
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
  select draft_id into v_owner from public.case_seeds where case_id = p_case_id for update;
  if found and v_owner <> p_draft_id then
    raise exception 'case id % is already published', p_case_id using errcode = '23505';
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
