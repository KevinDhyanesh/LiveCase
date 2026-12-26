-- Six cases from current market data: catalog rows (sessions reference cases.id).
-- Answer keys are NOT stored here; they live in server code (src/server/cases).
insert into public.cases (id, title, company, case_type) values
  ('maruti-suzuki-q2-fy27', 'Maruti Suzuki: record car sales, shrinking profit', 'Maruti Suzuki', 'Profitability'),
  ('hdfc-bank-q2-fy27', 'HDFC Bank: deposits surge, profit crawls', 'HDFC Bank', 'Profitability'),
  ('bharti-airtel-q2-fy27', 'Airtel: time to raise mobile prices?', 'Bharti Airtel', 'Pricing'),
  ('tcs-q2-fy27', 'TCS: is double-digit growth really back?', 'Tata Consultancy Services (TCS)', 'Growth'),
  ('sun-pharma-organon', 'Sun Pharma buys Organon: smart deal or too much debt?', 'Sun Pharma', 'M&A'),
  ('upi-market-sizing', 'How much do Indians pay shops by UPI each month?', 'UPI payments market', 'Market sizing')
on conflict (id) do update set title = excluded.title, company = excluded.company, case_type = excluded.case_type;
