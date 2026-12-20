# LiveCase: project brief

## Goal
A web app where users practise consulting case interviews on REAL Indian
companies' latest public numbers, with an AI interviewer that pushes back,
plus a scorecard at the end.

## What makes it different
1. Fresh: cases are built from companies' latest results/reports
2. Verifiable: every number in an exhibit shows its source (doc + page)
3. India-focused: Indian companies, ₹/lakh/crore maths, Indian roles

## Core loop
Pick company + case type -> interviewer gives prompt -> user clarifies and
structures -> AI challenges weak structure -> exhibits unlock only when the
user asks the right question -> maths -> recommendation -> scorecard -> progress

## Screens
1. Landing (dark, bold, one call to action)
2. Case picker (company tiles, filters: type + difficulty, "new this week" row)
3. Case room (chat left, exhibit panel right, timer + stage bar top, scratchpad)
4. Scorecard (5 scores: structure, hypothesis, maths, chart reading,
   synthesis; each with quotes from the user's answers; model answer; sources)
5. Progress dashboard (scores over time, weakest skill, next drill)
6. Case factory (admin only: paste report text -> AI drafts case seed ->
   review/edit -> publish)

## Case seed (core data object)
situation, hidden root cause (answer key), 3-4 exhibits with numbers +
source tags, ideal structure, maths checkpoints, rubric.
RULES: the answer key never reaches the client. The interviewer only uses
numbers from the seed and never invents data.

## Interviewer behaviour
Interviewer-led format. Must challenge generic or memorised frameworks.
No empty praise. Reveal exhibits only on relevant questions.
Stages: clarify -> structure -> analyse -> synthesise.

## Stack
Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, Supabase
(auth + Postgres), AI model API (Gemini for now; keep the provider
swappable behind one module), Recharts, deployed on Vercel.

## Tables
users, cases, sessions, messages, scores

## Design
Dark mode, bold and minimal, monospace font for numbers. No consulting-firm
logos. Footer: "Simplified for practice. Not investment advice. Not
affiliated with any consulting firm."

## Build phases (current phase marked)
- [x] Phase 0: setup + blank dark landing page (Batch 1; running locally only, no GitHub/Vercel yet)
- [x] Phase 1: one hand-built case, playable end to end in the case room (Batch 2: Asian Paints Q2 FY27)   <- needs a real-key playtest
- [x] Phase 2: scorecard + Supabase auth + saved sessions (Batch 3)   <- needs KEV's real sign-up test
- [ ] Phase 2: scorecard + Supabase auth + saved sessions (MVP)
- [x] Phase 3: case factory (Batch 4) + 10 cases (Batch 5: hand-built from official Q2 FY27 filings; each keeps its transcription in src/server/cases/sources and must pass the factory checks in all-cases.test.ts)
- [ ] Phase 4: picker + dashboard done (Batch 6: /cases with filters, /progress with Recharts; progress maths in src/lib/progress.ts); polish + shareable scorecard image still to do

## Working rules
- Secrets only in .env.local; never commit them
- Small steps: finish one phase, test, commit, then move on
- Explain changes simply; the owner is learning
- Every batch: brainstorm -> design doc (docs/superpowers/specs) -> plan (docs/superpowers/plans) -> tests first -> verify + code review

## Where things live
- Case seeds: src/server/cases (server-only; public copy built by toPublicCase allow-list)
- Rules engine (stages, exhibit release, maths): src/server/engine (pure, tested)
- AI provider (swappable, Gemini adapter + fake): src/server/ai
- Interviewer turn: src/server/interviewer; scorecard: src/server/scorecard
- Sessions: src/server/session (SessionRepository; memory for tests, Supabase for the app). Writes only server-side via SUPABASE_SECRET_KEY and the livecase_* Postgres functions (supabase/migrations); browsers read own rows via RLS
- Case factory (admin only, app_metadata.role = "admin"): src/server/factory (checks, AI draft, handlers, Supabase storage), /admin/factory, /api/admin/drafts. Published cases come from case_seeds via src/server/cases/supabase-catalog.ts
- Auth: src/lib/supabase (cookies, proxy.ts), /login, /auth/callback, /history; redirects go through src/lib/safe-next.ts
- API: src/app/api/sessions; case room UI: src/components/case-room
- Tests: `npm test` (Vitest)

@AGENTS.md
