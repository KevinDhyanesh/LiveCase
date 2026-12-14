# Batch 2: First Playable Case Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One Asian Paints Q2 FY27 profitability case, playable end to end in a case room, with the answer key kept on the server.

**Architecture:** A zod-validated case seed (server-only) feeds a pure engine (stages, exhibit release, maths check). An interviewer module asks an `AiProvider` for structured JSON, validates it, applies the engine, and returns only public state. Two route handlers expose start and turn; a client case room renders chat, exhibits, stage bar, timer and scratchpad.

**Tech Stack:** Next.js 16 App Router, TypeScript, zod, `@google/genai`, Vitest, `server-only`.

**Spec:** `docs/superpowers/specs/2026-12-14-batch2-first-playable-case-design.md`

## Global Constraints
- Every exhibit number carries `source: { doc, slide, pdfPage }`; PDF page = slide + 1.
- Private seed fields never appear in any response before stage `done`.
- Interviewer uses only seed numbers; no praise words.
- `GEMINI_API_KEY` and `GEMINI_MODEL` (default `gemini-3.8-flash`) come from `.env.local`; never committed.
- Sessions are in memory only.

## Review Focus
1. User sends an empty or 5,000-character message: API returns 400 for empty, truncates nothing silently (limit 2,000 chars, 400 above it). Test in Task 6.
2. Gemini key missing: start still works; turn returns a clear "AI not configured" 503, not a crash. Test in Task 6.
3. Unknown session id (e.g. after a restart): 404 with a "start a new case" message. Test in Task 6.
4. AI reply that leaks the root cause text verbatim before `done`: server replaces it with a safe fallback. Test in Task 5.
5. Number formats like "17.1 %", "₹286 crore", "286cr", "28,600 lakh" all parse; text with no number is reported as "no number found", never as wrong. Test in Task 3.

---

### Task 1: Tooling and case seed

**Files:**
- Modify: `package.json` (add deps `zod`, `@google/genai`, `server-only`; devDeps `vitest`, `vite-tsconfig-paths`; script `"test": "vitest run"`)
- Create: `vitest.config.ts`, `src/server/cases/schema.ts`, `src/server/cases/asian-paints-q2-fy27.ts`, `src/server/cases/index.ts`, `src/test/server-only-stub.ts`
- Test: `src/server/cases/cases.test.ts`

**Interfaces:**
- Produces: `CaseSeedSchema` (zod), `type CaseSeed`, `type Exhibit { id; title; unlockTopics: string[]; columns: string[]; rows: (string|number)[][]; unit; source: { doc; slide; pdfPage } }`, `type Checkpoint { id; question; answer: number; tolerance: number; unit: "%"|"cr" }`, `getCase(id: string): CaseSeed | undefined`.
- Seed private fields: `rootCause: string`, `idealStructure: string[]`, `rubric: string[]`, `checkpoint.answer`, `checkpoint.tolerance`, `modelAnswer: string`.

- [ ] Write failing tests: `seed parses with CaseSeedSchema`; `every exhibit row number has a source`; `checkpoint answers match the exhibit numbers` (1440/8424*100 within 0.05 of 17.1; 8424*(43.7-40.3)/100 within 1 of 286).
- [ ] Run `npm test` → FAIL (module missing).
- [ ] Implement schema and seed with the spec's exact numbers (exhibits 1–3, checkpoints 1–2). `vitest.config.ts` aliases `server-only` to the stub.
- [ ] Run `npm test` → PASS. Commit.

### Task 2: Public case view

**Files:** Create `src/server/cases/public.ts`; Test `src/server/cases/public.test.ts`

**Interfaces:** Produces `type PublicCase` and `toPublicCase(seed: CaseSeed): PublicCase` (id, title, company, prompt, timerMinutes, exhibit list as `{ id, title }` only, checkpoints as `{ id, question, unit }`).

- [ ] Failing tests: `public case has no private keys` (recursive key scan for rootCause, idealStructure, rubric, answer, tolerance, modelAnswer, rows, unlockTopics); `JSON of public case contains none of the private strings`.
- [ ] Run → FAIL. Implement as an allow-list copy. Run → PASS. Commit.

### Task 3: Engine

**Files:** Create `src/server/engine/stages.ts`, `src/server/engine/exhibits.ts`, `src/server/engine/maths.ts`; Tests alongside as `*.test.ts`.

**Interfaces:**
- `type Stage = "clarify"|"structure"|"analyse"|"synthesise"|"done"`; `nextStage(s: Stage): Stage`.
- `type CheckpointState = { id: string; attempts: number; passed: boolean }`.
- `canAdvance(stage: Stage, checkpoints: CheckpointState[]): boolean` — analyse→synthesise only when each checkpoint is passed or has ≥2 attempts; all other stages true; done false.
- `releaseExhibits(stage: Stage, requested: string[], seed: CaseSeed, already: string[]): string[]` — returns newly released ids: known ids only, not already released, never in `clarify`.
- `parseNumber(text: string): number | null` — handles commas, `%`, `₹`, `cr`/`crore`, `lakh` (converted to crore ÷100); returns the last number in the text.
- `checkAnswer(cp: Checkpoint, value: number): boolean` — `|value - answer| <= tolerance`.

- [ ] Failing tests: stage order; gate cases (0 attempts false, passed true, 2 failed attempts true); release rejects unknown id, duplicates, and clarify stage; `parseNumber("about 17.1 %")===17.1`, `("₹286 crore")===286`, `("1,440")===1440`, `("28,600 lakh")===286`, `("no idea")===null`; `checkAnswer` 17.0 true, 16.8 false, 286±10.
- [ ] Run → FAIL. Implement. Run → PASS. Commit.

### Task 4: AI provider module

**Files:** Create `src/server/ai/types.ts`, `src/server/ai/fake.ts`, `src/server/ai/gemini.ts`, `src/server/ai/index.ts`; Test `src/server/ai/fake.test.ts`

**Interfaces:**
- `interface AiProvider { generateJson(input: { system: string; messages: { role: "user"|"model"; text: string }[]; jsonSchema: object }): Promise<string> }`
- `createFakeProvider(replies: string[]): AiProvider & { calls: unknown[] }` (returns replies in order, records calls).
- `getAiProvider(): AiProvider | null` — null when `GEMINI_API_KEY` is unset.
- Gemini: `ai.models.generateContent({ model, contents, config: { systemInstruction, responseMimeType: "application/json", responseJsonSchema } })`, return `response.text`.

- [ ] Failing test: fake returns replies in order and records calls; `getAiProvider()` is null without the key.
- [ ] Run → FAIL. Implement. Run → PASS. Commit.

### Task 5: Interviewer turn

**Files:** Create `src/server/interviewer/prompt.ts`, `src/server/interviewer/turn.ts`, `src/server/session/store.ts`; Test `src/server/interviewer/turn.test.ts`

**Interfaces:**
- `type Session = { id; caseId; stage: Stage; released: string[]; checkpoints: CheckpointState[]; activeCheckpoint: string | null; history: { role: "user"|"model"; text: string }[]; startedAt: number }`
- Store: `createSession(caseId): Session`, `getSession(id): Session | undefined`, `saveSession(s)`; map on `globalThis`.
- AI output zod schema `TurnOutput = { reply: string; requestedExhibits: string[]; stageGoalMet: boolean; userNumber: number | null }`.
- `runTurn(session: Session, userText: string, ai: AiProvider, seed: CaseSeed): Promise<TurnResult>`; `TurnResult = { reply: string; stage: Stage; newExhibits: PublicExhibit[]; checkpoint?: { id; question; result: "correct"|"wrong"|"no-number" }; reveal?: { rootCause; modelAnswer; workedMaths: string[] } }` where `PublicExhibit` includes rows and sources (released exhibits are public).
- `buildSystemPrompt(seed, session): string` — includes seed numbers, stage goal, rules (no invented numbers, no praise, challenge generic frameworks, never state the root cause before synthesise).
- Order inside `runTurn`: append user text → call AI → parse JSON (retry once, then fallback reply "Let's keep going. Walk me through your next step.") → release exhibits → in analyse, set/check active checkpoint using `parseNumber(userText)` (server value wins over `userNumber`) → advance stage if `stageGoalMet && canAdvance` → leak guard: if reply contains `seed.rootCauseLeakPhrases` before done, use fallback → at done attach reveal.

- [ ] Failing tests (fake AI): `releases requested exhibit in structure stage`; `ignores unknown exhibit id`; `malformed JSON twice gives fallback reply`; `maths checkpoint marked correct from user text 17.1`; `cannot reach synthesise without checkpoints`; `leaked root cause phrase replaced before done`; `reveal only at done`.
- [ ] Run → FAIL. Implement (add `rootCauseLeakPhrases: string[]` to the seed schema, private). Run → PASS. Commit.

### Task 6: API routes

**Files:** Create `src/app/api/sessions/route.ts`, `src/app/api/sessions/[id]/messages/route.ts`, `src/server/api/handlers.ts`; Test `src/server/api/handlers.test.ts`

**Interfaces:** `startSession(body: unknown): Response`, `postMessage(id: string, body: unknown, ai: AiProvider | null): Promise<Response>`; routes are thin wrappers. Start returns `{ sessionId, case: PublicCase, stage, opening: string }` (opening = seed prompt, no AI call).

- [ ] Failing tests: start with unknown case → 404; start ok has no private strings; message empty → 400; >2,000 chars → 400; unknown session → 404; ai null → 503; full scripted playthrough with fake AI: no response before done contains any private string; done response contains reveal.
- [ ] Run → FAIL. Implement. Run → PASS. Commit.

### Task 7: Case room UI

**Files:** Create `src/app/case/[caseId]/page.tsx` (server: 404 for unknown case), `src/components/case-room/case-room.tsx` (client), `stage-bar.tsx`, `exhibit-panel.tsx`, `chat.tsx`, `scratchpad.tsx`; Modify `src/app/page.tsx` CTA href to `/case/asian-paints-q2-fy27`; delete `src/app/cases/page.tsx`.

- [ ] Build: top bar (case title, stage bar of 4 stages, mm:ss count-up timer in mono vs 25:00 target); left chat with input (disabled while sending); right exhibit panel (tables, numbers in mono, source line "Source: Investor presentation Q2 FY27, slide 25 (PDF p.26)"); collapsible scratchpad textarea; at done, reveal card.
- [ ] Verify in the browser at localhost:3000 with no key (503 message shown nicely) and, if a key is present, one real turn. Commit.

### Task 8: Verify and review
- [ ] `npm test`, `npm run lint`, `npm run build` all pass.
- [ ] Code review of the whole batch (fresh reviewer); fix real findings.
- [ ] Update `CLAUDE.md` current phase and `.env.example` (`GEMINI_API_KEY=`, `GEMINI_MODEL=gemini-3.8-flash`). Commit.
