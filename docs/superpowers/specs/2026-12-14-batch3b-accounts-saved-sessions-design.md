# Batch 3b: accounts and saved sessions (design)

Status: KEV approved creating the free Supabase project "LiveCase" (ap-south-1) and email + password sign-in (2026-12-14).

## Intent
Each candidate signs in, and every case they play is saved: they can leave and resume, and see past cases with their scores. This replaces the in-memory store, so a server restart no longer loses a case.

## Goals
- Email + password sign-up and sign-in (Supabase Auth, cookie sessions via `@supabase/ssr`, refreshed in `proxy.ts`).
- Playing a case requires sign-in; the case page redirects to `/login?next=…`.
- Sessions, messages and scores live in Postgres. A user can read only their own rows.
- Writes happen only on the server with the secret key, so a user can't edit their own stage, maths results or scores through the public API.
- `/history` lists the user's cases (case, date, stage, overall score) with Resume / View.
- The answer key still lives only in server code; it is never stored in the database.

## Non-goals
Password reset, social login, profile page, progress charts (Phase 4).

## Approaches
- **A. Browser writes with RLS insert/update policies.** No secret key needed, but a user could set their own checkpoints to "passed" or rewrite scores via the Data API. Rejected: breaks score integrity.
- **B. Server-only writes with the secret key; RLS read-only for owners (picked).** One extra env value; the server stays the only judge.
- **C. SECURITY DEFINER RPC functions.** Works, but more SQL surface and easy to get wrong. Rejected.

## Data model (`supabase/migrations`)
- `cases` (id, title, company, case_type): public catalog, readable by anyone. No answer key.
- `case_sessions` (id, user_id, case_id, stage, released text[], checkpoints jsonb, started_at, updated_at, ended_at).
- `case_messages` (id, session_id, user_id, seq, role, text, created_at), unique (session_id, seq).
- `scores` (session_id pk, user_id, overall, skills jsonb, created_at).
- RLS on all; owners may SELECT their rows (`to authenticated using ((select auth.uid()) = user_id)`); no insert/update/delete policies; table write grants revoked from `anon`/`authenticated`.
- `auth.users` is the users table (no separate profiles table yet).

## Server
- `SessionRepository` interface: `create(userId, seed)`, `get(id)`, `save(session)` (updates the row, inserts unsaved messages), `saveScorecard(session, card)`, `listForUser(userId)`. Memory implementation for tests; Supabase implementation with the secret key.
- Handlers take the signed-in user id; a session owned by someone else is answered as 404.
- `GET /api/sessions/:id` returns the public state to resume (messages, released exhibits, stage, reveal if done).
- Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (server only).
