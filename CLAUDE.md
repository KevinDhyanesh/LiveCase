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
- [ ] Phase 0: setup + deploy blank dark landing page   <- CURRENT
- [ ] Phase 1: one hand-built case, playable end to end in the case room
- [ ] Phase 2: scorecard + Supabase auth + saved sessions (MVP)
- [ ] Phase 3: case factory + 10 cases
- [ ] Phase 4: picker, dashboard, polish, shareable scorecard image

## Working rules
- Secrets only in .env.local; never commit them
- Small steps: finish one phase, test, commit, then move on
- Explain changes simply; the owner is learning

@AGENTS.md
