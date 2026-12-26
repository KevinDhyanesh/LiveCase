# Six cases from the current market

## Intent
KEV asked (2026-12-26): "know the current market and add more cases". The first 12 cases had no bank, IT, telecom, pharma or car company, and no pricing or M&A case.

## What was added
| Case | Type | Level | Why now |
| --- | --- | --- | --- |
| Maruti Suzuki, Q2 FY27 | Profitability | Medium | Record volumes, net profit down 27% |
| HDFC Bank, Q2 FY27 | Profitability | Hard | Average deposits up 16.8%, profit up 4.7% |
| Bharti Airtel, Q2 FY27 | Pricing (new) | Medium | Data use up far more than revenue per user |
| TCS, Q2 FY27 | Growth | Medium | 11.2% growth in rupees, 2.8% without currency |
| Sun Pharma and Organon | M&A (new) | Hard | US$ 11.75 billion deal closed on 11 December 2026 |
| UPI merchant payments | Market sizing | Medium | November 2026 data |

## Approaches
1. **Hand-build from official documents: chosen.** Same method and checks as the first 12 cases.
2. Draft with the case factory, then edit. Needs KEV's admin login and still needs a full check by hand.
3. Fewer, deeper cases. Leaves the sector gaps open.

## Rules
- Same seed format, tests and number checks as every other case. No schema change.
- The interviewer gets its own stage goals for "Pricing" and "M&A" in src/server/interviewer/prompt.ts.
- supabase/migrations/20261226120000_market_cases.sql must run before the code goes live, because a session needs its case row.

## How the sources were checked
- HDFC Bank, Airtel, Sun Pharma: every transcribed number was compared with the same page of the original PDF.
- TCS: the site blocks downloads, so the numbers come from the PDF's extracted text. Slide numbers are as printed.
- Maruti: company press release, plus a news report (material costs) and a call transcript (margin drivers).
- UPI: NPCI blocks automated reading, so monthly data comes from a report quoting NPCI and the rest from the Press Information Bureau.
