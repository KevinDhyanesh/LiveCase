# Batch 4: case factory (design)

Status: KEV said "proceed with batch 4" (2026-12-17). Batch 4 = the case factory from the brief (screen 6, phase 3).

## Intent
Let the admin turn a company's published results into a playable case without writing code: paste report text, the AI drafts a case seed, the admin checks and edits it, then publishes. Batch 5 uses this to make 10 real cases.

## Goals
- Admin only. Admin = a user whose `app_metadata.role` is `"admin"` (set by SQL; users can't edit app_metadata). Everyone else gets 404.
- Draft: admin gives the source document name, URL, and the pasted text with page markers like `[page 26]`. The AI returns a full case seed; the server validates it against `CaseSeedSchema`.
- Number check (deterministic, server-side): every number in every exhibit row and note must appear in the pasted source text. Unmatched numbers are listed and block publishing.
- Page check: every exhibit's `pdfPage` must be a page marker present in the source.
- Edit: the admin edits the draft as JSON with live validation errors and the number-check report.
- Publish: only a valid draft with zero unmatched numbers; the case appears in the `cases` catalog and becomes playable at `/case/<id>`.
- The answer key stays server-only: drafts and published seeds live in a table with RLS on and no policies for browsers.

## Non-goals
Case picker (later batch), uploading PDFs (paste text only), unpublishing UI (can be done in SQL).

## Anti-goals
- A published case with a number that isn't in the source.
- The AI's draft going live without a human publish click.

## Approaches
- **A. AI drafts, human edits structured form.** Friendliest, but a big form for a nested seed. Deferred.
- **B. AI drafts, human edits JSON with validation + number check (picked).** Small, exact, and every rule is enforced by the server.
- **C. No AI, admin writes JSON by hand.** Slow; defeats the factory's purpose.

## Design
- Table `case_seeds` (id text pk, status draft|published, seed jsonb, source_doc, source_url, source_text, created_by, created_at, updated_at, published_at). RLS on, no browser policies, browser grants revoked.
- `CaseCatalog` interface: `get(id)` returns a code-defined case first, else a published DB case. Handlers and pages use it via the request context (memory catalog in tests).
- `src/server/factory/`: `checkNumbers(seed, sourceText)`, `checkPages(seed, sourceText)`, `draftCase(input, ai)`, `validateDraft(json, sourceText)` returning `{ seed?, errors[], unmatched[], badPages[] }`.
- Admin API (server actions or routes): create draft, save draft, publish. All check admin.
- Screens: `/admin/factory` (drafts list + new draft form), `/admin/factory/[id]` (JSON editor, check results, Save, Publish).
