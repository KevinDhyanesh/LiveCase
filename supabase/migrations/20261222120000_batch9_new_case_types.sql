-- Batch 9: catalog rows for the market sizing and market entry cases (sessions reference cases.id).
-- Answer keys are NOT stored here; they live in server code (src/server/cases).
insert into public.cases (id, title, company, case_type) values
  ('pune-ev-market-sizing', 'How many EVs are sold in Pune a year?', 'Pune EV market', 'Market sizing'),
  ('jubilant-popeyes-q2-fy27', 'Popeyes India: time to enter many more cities?', 'Jubilant FoodWorks (Popeyes India)', 'Market entry')
on conflict (id) do update set title = excluded.title, company = excluded.company, case_type = excluded.case_type;
