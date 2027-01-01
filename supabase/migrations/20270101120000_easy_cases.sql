-- Four Easy cases for beginners: catalog rows (sessions reference cases.id).
-- Answer keys are NOT stored here; they live in server code (src/server/cases).
insert into public.cases (id, title, company, case_type) values
  ('ultratech-cement-q2-fy27', 'UltraTech: more cement, or more profit per tonne?', 'UltraTech Cement', 'Growth'),
  ('indian-hotels-q2-fy27', 'Taj hotels: fuller rooms or higher prices?', 'Indian Hotels (Taj)', 'Growth'),
  ('max-healthcare-q2-fy27', 'Max Healthcare: sales up, profit down. Is something wrong?', 'Max Healthcare', 'Profitability'),
  ('air-travel-market-sizing', 'How many people fly within India in a month?', 'India air travel market', 'Market sizing')
on conflict (id) do update set title = excluded.title, company = excluded.company, case_type = excluded.case_type;
