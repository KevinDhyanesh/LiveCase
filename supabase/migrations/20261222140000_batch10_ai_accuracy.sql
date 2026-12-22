-- Batch 10: how accurate the AI's first draft was, before any human edit (numbers found in the source, valid pages).
alter table public.case_drafts add column if not exists ai_accuracy jsonb;
