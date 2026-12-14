# Batch 3a: scorecard (design)

Status: KEV said "start batch 3" (scorecard, accounts, saved sessions). This doc covers the scorecard, which needs no database. Accounts and saved sessions (3b) wait for KEV's OK to create a Supabase project.

## Intent
After a case ends, show how the candidate did on the 5 skills in the brief (structure, hypothesis, maths, chart reading, synthesis), each backed by quotes from their own answers, plus the model answer and the sources.

## Goals
- 5 scores, 1 to 5, each with 0 to 2 verbatim quotes and one line of feedback that says what to do better.
- Maths is scored by the server from checkpoint results, not by the AI.
- Quotes are verified: any quote that is not a word-for-word span of a candidate message is dropped.
- The scorecard exists only after stage `done`; before that the endpoint refuses.
- An AI failure does not lose the result: the reveal still shows, and the scorecard can be retried.

## Non-goals
Saving scorecards (3b), progress over time (Phase 4), shareable image (Phase 4).

## Anti-goals
Empty praise. Quotes the candidate never wrote. A maths score that disagrees with what the server marked.

## Approaches
- **A. Score inside the final interviewer turn.** One call, but the turn prompt grows and a scorecard failure would break the turn. Rejected.
- **B. Separate scorecard endpoint, generated once at done and cached on the session (picked).** One focused AI call with the rubric and transcript; server validates and fills maths; retryable.
- **C. Fully rule-based scoring (keywords).** Predictable but can't judge structure quality. Rejected.

## Design (B)
- `src/server/scorecard/`: `mathsScore(checkpoints)`: per checkpoint 5 if right first try, 3 if right on the second, 1 otherwise; the skill score is the rounded mean. `verifyQuotes(quotes, candidateMessages)`: keeps quotes (≥ 3 words) that appear in a candidate message after normalising whitespace, quotes marks and case. `buildScorecard(seed, session, ai)`: AI returns JSON for the 4 judged skills; scores clamped to 1-5 integers; missing skills get score 1 and "Not shown in this case"; maths quotes come from the candidate's maths answers.
- Overall = mean of the 5 scores, one decimal.
- Scorecard also carries model answer, worked maths, and the sources of all exhibits (doc, slide, PDF page, URL).
- `POST /api/sessions/[id]/scorecard`: 404 unknown session, 409 if not done, 503 if AI unavailable, else the scorecard (cached on the session; second call returns the cache without an AI call).
- Case room: at done, below the reveal, the scorecard card loads automatically with a retry button on failure. Scores in mono.
