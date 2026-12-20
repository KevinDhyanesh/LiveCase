# Batch 6: case picker + progress dashboard (design)

Status: KEV said "start batch 6" (2026-12-20). Screens 2 and 5 of the brief.

## Intent
Let candidates choose a case that fits them, and see whether they are improving and what to practise next.

## Case picker (/cases)
- Company tiles: company, title, case type, difficulty, "New" badge.
- Filters: case type (chips, multi-select off = single choice incl. "All"), difficulty (Easy / Medium / Hard, single choice incl. "All").
- "New this week" row at the top: cases published in the last 7 days (newest first). Hidden when empty.
- Shows hand-built cases and factory-published cases.

## Data added to every case (public, not secret)
- `difficulty`: "Easy" | "Medium" | "Hard". Rule of thumb: Easy = one clear driver and simple maths; Medium = two drivers or a mix effect; Hard = multi-layer P&L walk or strategy judgement with base effects.
- `publishedOn`: ISO date. Hand-built: Asian Paints 2026-12-14, the other nine 2026-12-20. Factory cases: the publish date.

## Progress dashboard (/progress, signed in)
- Data: every finished case with a scorecard (date, case, overall, 5 skill scores).
- Overall score over time (line chart, Recharts), oldest to newest.
- Average per skill (bar chart) over the last 5 scored cases.
- Weakest skill = lowest average over the last 5 scored cases; ties broken by the fixed skill order (structure, hypothesis, maths, chart reading, synthesis).
- Next drill = a case the candidate hasn't finished, preferring: (1) unplayed over played, (2) a difficulty that matches their level (average overall < 2.5 Easy, < 3.5 Medium, else Hard; fall back to nearest), (3) newest first. Plus one concrete practice tip for the weakest skill.
- Empty state: no scored cases yet, with a link to /cases.

## Approaches
- **A. Compute progress in SQL views.** Fast at scale but logic split between SQL and TS, harder to test. Rejected for now.
- **B. Load the user's scores via the repository and compute in a pure TS function (picked).** Fully unit-tested; data size per user is small.

## Non-goals
Shareable scorecard image, mobile polish (Batch 7/10), deployment.
