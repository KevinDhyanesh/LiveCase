<p align="center">
  <a href="https://livecase-five.vercel.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/logo/livecase-logo-on-dark.svg">
      <img src="docs/logo/livecase-logo.svg" alt="LiveCase" width="300">
    </picture>
  </a>
</p>

<p align="center">
  <strong>Practise consulting case interviews on real, recent numbers from Indian companies.</strong><br>
  An AI interviewer pushes back, the data unlocks when you ask for it, and you get a scorecard at the end.
</p>

<p align="center">
  <a href="https://livecase-five.vercel.app"><strong>Try it live</strong></a> ·
  <a href="https://livecase-five.vercel.app/cases">Browse the cases</a> ·
  <a href="https://livecase-five.vercel.app/accuracy">See the AI accuracy results</a>
</p>

![LiveCase home page: "Stop memorising. Start solving."](docs/screenshots/home.png)

Most case practice uses made-up companies and frameworks you can memorise. LiveCase starts from what a company actually reported. IndiGo grew revenue 25.9% in a quarter and still lost money. Why? You have to ask for the right data, do the maths and defend an answer.

## How a case works

![An interviewer question, an unlocked cost exhibit with its source page, and an example scorecard](docs/screenshots/how-it-works.png)

1. **Clarify.** Ask what you need to know. The interviewer is told to answer only from the case and never make up a fact.
2. **Structure.** Lay out your approach. Expect to be challenged if it sounds memorised.
3. **Analyse.** Ask the right question to unlock an exhibit, then work through the maths checks. You get two tries at each.
4. **Synthesise.** Give the CEO your recommendation.

You then see the answer, the worked maths and a **scorecard** out of 5 for structure, hypothesis, maths, chart reading and synthesis. Its quotes are your own words, and you can download the scores as an image.

There is also:

- **Voice mode.** Speak your answers and hear the replies, hands-free if you like. Speaking works in Chrome, Edge and Safari.
- **Progress page.** Your scores over time, your weakest skill and which case to try next.
- **Saved cases.** Leave halfway and pick it up later from your history.

## The cases

| Company or market | The question | Type | Level |
| --- | --- | --- | --- |
| Asian Paints | Growth without profit | Profitability | Easy |
| Hero MotoCorp | Where does the next leg of growth come from? | Market strategy | Easy |
| UltraTech Cement | More cement, or more profit per tonne? | Growth | Easy |
| Indian Hotels (Taj) | Fuller rooms or higher prices? | Growth | Easy |
| Max Healthcare | Sales up, profit down. Is something wrong? | Profitability | Easy |
| India air travel market | How many people fly within India in a month? | Market sizing | Easy |
| PI Industries | A small sales dip, a big profit drop | Profitability | Medium |
| Eternal (Zomato, Blinkit) | Food delivery company, or quick commerce company? | Growth strategy | Medium |
| Jubilant FoodWorks (Domino's India) | More stores, slower stores? | Growth strategy | Medium |
| Tata Consumer Products | Beyond tea | Growth strategy | Medium |
| Pune EV market | How many EVs are sold in Pune a year? | Market sizing | Medium |
| UPI payments market | How much do Indians pay shops by UPI each month? | Market sizing | Medium |
| Maruti Suzuki | Record car sales, shrinking profit | Profitability | Medium |
| Tata Consultancy Services (TCS) | Is double-digit growth really back? | Growth | Medium |
| Bharti Airtel | Time to raise mobile prices? | Pricing | Medium |
| IndiGo | Record revenue, still a loss | Profitability | Hard |
| Havells India | A 35% growth quarter that didn't feel like one | Profitability | Hard |
| Varun Beverages | A third more sales, an eighth more profit | Profitability | Hard |
| Trent (Westside, Zudio) | Is the growth healthy? | Growth | Hard |
| Jubilant FoodWorks (Popeyes India) | Time to enter many more cities? | Market entry | Hard |
| HDFC Bank | Deposits surge, profit crawls | Profitability | Hard |
| Sun Pharma | Buying Organon: smart deal or too much debt? | M&A | Hard |

Most company cases use results for July to September 2026, taken from official company documents. The Maruti case also uses a news report and an earnings call transcript, and the Sun Pharma case uses its own deal documents from April and December 2026. The Pune and UPI cases use official data as quoted in other reports, and the air travel case uses the aviation regulator's own monthly report. Every exhibit names its source, and the text behind each case is in [`src/server/cases/sources`](src/server/cases/sources).

## Can you trust the AI?

The AI runs the conversation. The server keeps control of the facts:

- **Maths is marked by code.** The AI is told whether you were right. It doesn't decide.
- **Locked data stays locked.** Until you unlock an exhibit, the AI gets only its title and topics, not the table.
- **The answer stays on the server** until the case is finished. Replies that would give it away are caught and replaced.
- **Scorecard quotes are checked.** A quote you didn't write is dropped.

```mermaid
flowchart LR
  You([You]) -->|message| Marks[Server marks<br>any maths]
  Marks --> AI[Gemini<br>drafts a reply]
  AI --> Rules[Server checks stage,<br>exhibits and leaks]
  Rules -->|reply and any<br>unlocked exhibit| You
```

### Measured, not assumed

An admin tool, the case factory, uses AI to draft new cases from a results PDF. To see how far it can be trusted, a benchmark had it redraft the first 12 cases from their sources and scored each first draft before any human edit:

| Result (22 December 2026) | |
| --- | --- |
| Numbers that appear in the source | **98.3%** (415 of 422) |
| Exhibits that cite a real page | **100%** |
| Drafts that passed every check with no edits | **6 of 11** |

One of the 12 drafts never came back because the AI was busy. Two more didn't fit the case format, so they had no numbers to score. A draft with even one number missing from the source can't be published.

The check has a limit: it won't notice a real number placed in the wrong row. That's why a person reviews every case before it goes live. The [accuracy page](https://livecase-five.vercel.app/accuracy) has the case-by-case results.

## More screenshots

| Case list | On a phone |
| --- | --- |
| <img src="docs/screenshots/cases.png" alt="Case list with type and difficulty filters" width="560"> | <img src="docs/screenshots/phone-home.jpg" alt="Home page on a phone" width="250"> |

## Built with

| Part | Tools |
| --- | --- |
| App | Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Recharts |
| Accounts and saved cases | Supabase (Postgres). Row-level security limits people to their own cases. |
| AI | Google Gemini, with a lighter backup model. It sits behind [one module](src/server/ai), so it can be swapped. |
| Tests | Vitest, 367 tests |
| Hosting | Vercel |

## Run it yourself

You need [Node.js](https://nodejs.org) 22.12 or newer (an even-numbered version), a [Gemini API key](https://aistudio.google.com/apikey) and a [Supabase](https://supabase.com) project.

1. Get the code and install it:

   ```bash
   git clone https://github.com/KevinDhyanesh/LiveCase.git
   cd LiveCase
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the blanks. Keep this file private.

   | Variable | What it is |
   | --- | --- |
   | `GEMINI_API_KEY` | Your Gemini key |
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
   | `SUPABASE_SECRET_KEY` | Supabase secret key, used only on the server |

3. In Supabase, run the files in [`supabase/migrations`](supabase/migrations) in order.

4. Start the app and open http://localhost:3000:

   ```bash
   npm run dev
   ```

   In Windows PowerShell, use `npm.cmd` instead of `npm` if scripts are blocked.

To use the case factory at `/admin/factory`, set `app_metadata.role` to `"admin"` on your Supabase user.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests (no keys needed) |
| `npm run lint` | Checks the code style |
| `npm run build` | Builds for production |
| `npm run eval:factory` | Reruns the AI benchmark (uses your Gemini quota) |

### Where things live

| Folder | What's inside |
| --- | --- |
| `src/app` | Pages and API routes |
| `src/components/case-room` | Chat, exhibits, timer, voice and scorecard |
| `src/server/cases` | The 22 cases and their sources |
| `src/server/engine` | Rules for stages, exhibits and maths |
| `src/server/interviewer`, `src/server/scorecard` | The AI interviewer and scoring |
| `src/server/factory` | Case drafting and number checks |

## Disclaimer

Cases are simplified for practice. This is not investment advice. LiveCase is not affiliated with any consulting firm or with the companies featured.

Built by [Kevin Dhyanesh](https://github.com/KevinDhyanesh).
