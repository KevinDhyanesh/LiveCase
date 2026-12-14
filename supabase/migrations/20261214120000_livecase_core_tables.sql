-- LiveCase core tables. Applied to project lkmlnmcaufqigdtcmrqy on 2026-12-14.
-- The answer key is NOT stored here: it lives only in server code.

create table public.cases (
  id text primary key,
  title text not null,
  company text not null,
  case_type text not null,
  created_at timestamptz not null default now()
);

create table public.case_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  case_id text not null references public.cases(id),
  stage text not null check (stage in ('clarify','structure','analyse','synthesise','done')),
  released text[] not null default '{}',
  checkpoints jsonb not null,
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  ended_at timestamptz
);
create index case_sessions_user_started_idx on public.case_sessions (user_id, started_at desc);
create index case_sessions_case_idx on public.case_sessions (case_id);

create table public.case_messages (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.case_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  seq integer not null check (seq >= 0),
  role text not null check (role in ('user','model')),
  text text not null check (char_length(text) <= 8000),
  created_at timestamptz not null default now(),
  unique (session_id, seq)
);
create index case_messages_user_idx on public.case_messages (user_id);

create table public.scores (
  session_id uuid primary key references public.case_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  overall numeric(2,1) not null check (overall between 1 and 5),
  skills jsonb not null,
  created_at timestamptz not null default now()
);
create index scores_user_created_idx on public.scores (user_id, created_at desc);

-- Row Level Security: everyone can read the case catalog; users can read only their own rows.
-- There are no insert/update/delete policies: only the server (secret key) writes.
alter table public.cases enable row level security;
alter table public.case_sessions enable row level security;
alter table public.case_messages enable row level security;
alter table public.scores enable row level security;

create policy "cases are public" on public.cases for select to anon, authenticated using (true);
create policy "own sessions" on public.case_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy "own messages" on public.case_messages for select to authenticated using ((select auth.uid()) = user_id);
create policy "own scores" on public.scores for select to authenticated using ((select auth.uid()) = user_id);

-- Defence in depth: browsers may read, never write.
revoke insert, update, delete, truncate on public.cases, public.case_sessions, public.case_messages, public.scores from anon, authenticated;
grant select on public.cases to anon, authenticated;
grant select on public.case_sessions, public.case_messages, public.scores to authenticated;

insert into public.cases (id, title, company, case_type)
values ('asian-paints-q2-fy27', 'Asian Paints: growth without profit', 'Asian Paints', 'Profitability');
