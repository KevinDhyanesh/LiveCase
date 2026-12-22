# Batch 8: Grow the case library each quarter

## Intent
Keep cases fresh: when companies post new quarterly results, LiveCase should flag which cases are out of date and make drafting the new one fast. KEV asked for this on 2026-12-21 ("Grow the case library automatically ... each quarter").

## What "automatic" means here
- **Automatic:** the app works out which quarter's results each company has now filed, flags the cases that are behind, and turns an uploaded results PDF into page-marked text.
- **Still done by the admin:** downloading the PDF and pressing publish. NSE blocks automated downloads (they failed earlier from both web-fetch and a server), and a case should never go live without a person checking it.

## Approaches
1. **Refresh queue + PDF upload: chosen.** Quarter maths tells the admin what's due, links straight to the NSE filings page, and a PDF upload fills the factory form with `[page N]` text. Works locally today, with no cron and no hosting.
2. Scheduled job that scrapes NSE and auto-drafts. NSE returns 403s and timeouts to bots, and a cron job needs the site to be deployed, which waits on "ship it". This is worth revisiting after launch.
3. Paste-only, as today. Too manual: page markers by hand are slow and error-prone.

## Rules
- Indian fiscal quarters: Q1 = Apr–Jun, Q2 = Jul–Sep, Q3 = Oct–Dec, Q4 = Jan–Mar. FY27 runs from April 2026 to March 2027.
- Calendar-year companies (such as Varun Beverages, `cy`) use calendar quarters.
- SEBI LODR deadlines: results are due within 45 days of quarter end, or 60 days for the year-end quarter. A quarter counts as "released" on its deadline.
- A case's quarter comes from its id suffix (`-q2-fy27`, `-q3-cy26`). A company's latest case is its newest quarter.
- Status per company:
  - "Up to date" when the latest case covers the newest released quarter.
  - Otherwise "Due", with the quarter to draft and the date its results were due.
- PDF upload: admin only, PDF only, at most 15 MB and 120 pages. Each page's text is prefixed with `[page N]`, and empty pages are skipped. The result is capped at the factory's 60,000-character source limit, with a note that the text was cut.

## Out of scope
Scraping NSE, scheduled jobs, and publishing without a person.
