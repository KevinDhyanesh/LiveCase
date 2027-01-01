# Four Easy cases for beginners

## Intent
KEV asked (2027-01-01): "add more easy cases". Only 2 of the 18 cases were Easy, and neither was a market sizing case.

## What was added
| Case | Type | The one idea a beginner learns |
| --- | --- | --- |
| UltraTech Cement, Q2 FY27 | Growth | Profit = tonnes sold × profit per tonne |
| Indian Hotels (Taj), Q2 FY27 | Growth | Revenue per room = occupancy × room price |
| Max Healthcare, Q2 FY27 | Profitability | One-time items can hide a healthy business |
| Domestic air passengers, October 2026 | Market sizing | Build an estimate, then check it from a second side |

Cement, hospitals and hotels had no case before.

## Approaches
1. **New cases on new companies: chosen.** Fills sector gaps and keeps every number fresh.
2. Easier versions of existing cases. Less work, but the same companies twice.
3. Relabel some Medium cases as Easy. Doesn't add anything to practise.

## Rules
- Easy means one clear driver and two short calculations. 20 minutes each.
- Same seed format, tests and number checks as every other case. No schema change. The interviewer's "Profitability" goal now also accepts a walk down the profit statement to tax, which the Max case needs.
- supabase/migrations/20270101120000_easy_cases.sql must run before the code goes live, because a session needs its case row.

## How the sources were checked
Every transcribed number was compared with the same page of the original PDF (three NSE filings and the DGCA traffic report).
