# Batch 2: first playable case (design)

Status: approved by KEV ("start with batch 2", 2026-12-14), as proposed on 2026-12-12 with Claude picking the company.

## Intent
One hand-built case, playable end to end in a case room: an AI interviewer leads, pushes back on weak structure, releases exhibits only when the candidate asks a relevant question, checks the maths, and ends with a reveal. This proves the core loop before accounts, saved sessions and the scorecard (Batch 3).

## Goals
- One real case built from a company's latest published numbers, each number tagged with document + page.
- The answer key (root cause, maths answers, ideal structure, rubric) never reaches the browser.
- The server, not the AI, decides stage changes, exhibit releases and whether maths is right.
- The AI provider sits behind one module; a fake provider runs every test without a key.

## Non-goals (this batch)
Accounts, database, saved sessions, scorecard, case picker, case factory, Recharts charts (exhibits are tables).

## Anti-goals
- The interviewer quoting a number that is not in the seed.
- Exhibits or answers appearing because the AI "felt like it".
- Empty praise ("Great answer!").

## The case
Asian Paints, standalone, Q2 FY27 (quarter ended 30 Sep 2026). Source: *Investor Conference: Q2 and H1 FY27 Results*, filed with BSE/NSE on 29 Oct 2026. Slide numbers are as printed; PDF page = slide + 1.

Prompt: "Asian Paints grew standalone net sales 14.8% this quarter, but PBDIT grew only 5.9%. The CEO wants to know why profitability is lagging growth and what to do."

Root cause (answer key): gross margin fell 339 bps (43.7% to 40.3%) because higher-cost inventory from steep raw material inflation in Q1 FY27 flowed through in Q2; price hikes only partly passed it on. Volume was healthy (+6.4%), so this is a cost/pass-through problem, not a demand problem. Cost optimisation partly offset it at PBDIT level (margin down only 144 bps).

Exhibits:
1. Standalone summary, Q2 FY26 vs Q2 FY27 (slide 25): net sales 7,336 / 8,424; gross contribution 3,227 / 3,426; PBDIT 1,360 / 1,440; PAT 956 / 1,096 (₹ cr). Unlocks on revenue/profit/cost questions.
2. Standalone gross margin trend, Q2 FY25 to Q2 FY27 (slide 24): 41.0, 43.0, 44.9, 43.2, 43.7, 44.9, 45.6, 43.8, 40.3 %. Unlocks on margin/raw material/input cost questions.
3. Decorative volume growth by quarter, Q1 FY25 to Q2 FY27 (slide 14): 7.1, -0.5, 1.6, 1.8, 3.9, 10.9, 7.9, 12.4, 9.0, 6.4 %; plus Q2 FY27 decorative value growth 14.5% (slide 17). Unlocks on volume/demand/price/mix questions.

Maths checkpoints:
1. PBDIT margin Q2 FY26 vs Q2 FY27: 1,360/7,336 = 18.5%; 1,440/8,424 = 17.1%. Check the Q2 FY27 margin, 17.1% ± 0.2.
2. Gross profit lost to the margin drop: 8,424 × (43.7% − 40.3%) ≈ ₹286 cr. Check ±10.

## Approaches considered
- **A. AI decides everything** (stage, exhibits, maths) from one prompt. Fastest, but the AI can leak, skip stages or mark wrong maths right. Rejected: breaks the "verifiable" promise.
- **B. Server state machine + AI as a classifier and writer (picked).** The AI returns structured JSON (reply text, which exhibits the question asks for, whether the stage goal is met, any number the user gave). The server validates it with zod, applies the rules, and sends the AI's reply only after checks.
- **C. No AI, scripted keyword bot.** Fully predictable, but can't push back on reasoning. Rejected: misses the product's point.

## Design (B)
- **Seed** (`src/server/cases/`): zod-validated `CaseSeed` with public parts (title, company, prompt, exhibits, checkpoint questions) and private parts (root cause, ideal structure, checkpoint answers, rubric). Files import `server-only`. `toPublicCase()` builds the browser copy from an allow-list.
- **Engine** (`src/server/engine/`), pure functions: stage order clarify → structure → analyse → synthesise → done; exhibit release (only seed ids, only once the case is past clarify); maths check with tolerance; stage gates: analyse → synthesise needs every checkpoint passed or tried twice.
- **AI module** (`src/server/ai/`): `AiProvider.generateJson(system, messages, schema)`. Gemini adapter via `@google/genai`, model from `GEMINI_MODEL` (default `gemini-3.8-flash`), key from `GEMINI_API_KEY` in `.env.local`. Fake provider for tests. Malformed AI output is retried once, then a safe fallback reply.
- **Interviewer** (`src/server/interviewer.ts`): builds the system prompt from the seed (numbers only from the seed, no praise, challenge generic frameworks), calls the AI, runs the engine, returns the reply plus public state.
- **Sessions**: in-memory map kept on `globalThis` (lost on restart; Supabase in Batch 3).
- **API**: `POST /api/sessions` (start), `POST /api/sessions/[id]/messages` (turn). Responses carry only public state.
- **Case room** (`/case/asian-paints-q2-fy27`): stage bar + timer on top, chat left, exhibit panel right (each number with its source), scratchpad. Landing CTA goes straight here until the picker exists.
- **End**: at done, show the root cause and the worked maths (this is the first time the answer key leaves the server).

## Tests (Vitest, written first)
Seed validates; public copy has no private fields and none of the private strings; engine stage order and gates; exhibit release rules; maths tolerance and number parsing (₹, "cr", "%", commas, lakh/crore); interviewer turn with the fake AI, including malformed JSON and an AI that requests an unknown exhibit; API responses never contain private strings until done.

## Left to the builder
Prompt wording, UI details, timer length (default 25 minutes, display only).
