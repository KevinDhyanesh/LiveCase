-- Batch 5: catalog rows for the hand-built cases (sessions reference cases.id).
-- Answer keys are NOT stored here; they live in server code (src/server/cases).
insert into public.cases (id, title, company, case_type) values
  ('indigo-q2-fy27', 'IndiGo: record revenue, still a loss', 'InterGlobe Aviation (IndiGo)', 'Profitability'),
  ('pi-industries-q2-fy27', 'PI Industries: a small sales dip, a big profit drop', 'PI Industries', 'Profitability'),
  ('trent-q2-fy27', 'Trent (Westside, Zudio): is the growth healthy?', 'Trent', 'Growth'),
  ('tata-consumer-q2-fy27', 'Tata Consumer: beyond tea', 'Tata Consumer Products', 'Growth strategy'),
  ('varun-beverages-q3-cy26', 'Varun Beverages: a third more sales, an eighth more profit', 'Varun Beverages', 'Profitability'),
  ('havells-q2-fy27', 'Havells: a 35% growth quarter that didn''t feel like one', 'Havells India', 'Profitability'),
  ('eternal-q2-fy27', 'Eternal: food delivery company, or quick commerce company?', 'Eternal (Zomato, Blinkit)', 'Growth strategy'),
  ('jubilant-foodworks-q2-fy27', 'Domino''s India: more stores, slower stores?', 'Jubilant FoodWorks (Domino''s India)', 'Growth strategy'),
  ('hero-motocorp-q2-fy27', 'Hero MotoCorp: where does the next leg of growth come from?', 'Hero MotoCorp', 'Market strategy')
on conflict (id) do update set title = excluded.title, company = excluded.company, case_type = excluded.case_type;
