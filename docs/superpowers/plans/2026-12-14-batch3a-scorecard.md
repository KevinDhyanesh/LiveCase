# Batch 3a: Scorecard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** A verified 5-skill scorecard after each case.
**Architecture:** Pure scoring helpers + one AI call validated by zod; cached on the in-memory session; new POST route; scorecard card in the case room.
**Tech Stack:** existing (Next.js 16, zod, Vitest, AiProvider).
**Spec:** `docs/superpowers/specs/2026-12-14-batch3a-scorecard-design.md`

## Global Constraints
- Skill ids: `structure`, `hypothesis`, `maths`, `chartReading`, `synthesis`; scores integers 1-5.
- Quotes must be verbatim spans (≥ 3 words) of candidate messages.
- Scorecard only at stage `done`.

## Review Focus
1. AI returns a quote with different capitalisation or curly quotes: still accepted. Task 1 test.
2. AI returns score 7 or 0 or "4": clamped / coerced to 1-5. Task 2 test.
3. AI omits a skill: score 1 with "Not shown in this case". Task 2 test.
4. Two clicks request the scorecard at once: one AI call (cache + busy guard). Task 3 test.
5. Candidate wrote only one or two short messages: scorecard still builds, no quotes. Task 2 test.

### Task 1: Scoring helpers
**Files:** Create `src/server/scorecard/score.ts`; Test `src/server/scorecard/score.test.ts`
**Produces:** `mathsScore(cps: CheckpointState[]): number`, `verifyQuotes(quotes: string[], candidate: string[]): string[]`, `SKILLS` (ids + labels).
- [ ] Tests: maths 5/3/1 cases and mean rounding; quote accepted verbatim, case/whitespace/curly-quote insensitive, rejected when invented, rejected under 3 words.
- [ ] Implement, pass, commit.

### Task 2: buildScorecard
**Files:** Create `src/server/scorecard/build.ts`; Test `src/server/scorecard/build.test.ts`; Modify `src/server/session/store.ts` (`scorecard?: Scorecard`).
**Produces:** `type Scorecard = { skills: { id; label; score; quotes; feedback }[]; overall: number; modelAnswer; workedMaths: string[]; sources: Source[] }`, `buildScorecard(seed, session, ai): Promise<Scorecard>` (throws `AiUnavailableError` after one retry).
- [ ] Tests (fake AI): maths score from session not AI; invented quote dropped; clamping; missing skill; overall mean; sources include every exhibit; AI failure throws.
- [ ] Implement, pass, commit.

### Task 3: Route
**Files:** Modify `src/server/api/handlers.ts` (`getScorecard(id, ai)`); Create `src/app/api/sessions/[id]/scorecard/route.ts`; Test in `handlers.test.ts`.
- [ ] Tests: 404, 409 before done, 503 on AI failure, 200 then cached (second call makes no AI call).
- [ ] Implement, pass, commit.

### Task 4: Scorecard card
**Files:** Create `src/components/case-room/scorecard-card.tsx`; Modify `case-room.tsx`.
- [ ] At done, fetch scorecard; loading line; error with Retry; card with overall, 5 rows (label, mono score /5, quotes in italics, feedback), sources list. Verify in browser with the real key. Commit.

### Task 5: Verify and review
- [ ] `npm test`, lint, build; code review; fix; commit.
