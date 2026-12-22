# LiveCase

**Practise consulting case interviews on the real numbers Indian companies just filed.**

An AI interviewer runs the case. The data unlocks as exhibits when you ask the right question. The server checks your maths, and every case ends with a scorecard on five skills. Every number in every exhibit cites the page of the company filing it came from.

![LiveCase home page](docs/screenshots/home.png)

## What it does

1. **Pick a case.** There are 10 cases built from the July to September 2026 results these companies filed with NSE: Asian Paints, IndiGo, PI Industries, Trent, Tata Consumer, Varun Beverages, Havells, Eternal, Jubilant FoodWorks and Hero MotoCorp. You can filter by case type and difficulty.
2. **Solve it in four stages:** clarify, structure, analyse, synthesise. The interviewer, powered by Gemini, answers only from the case. It pushes back on memorised frameworks and never gives away the answer.
3. **Unlock exhibits** by asking the right question. Each exhibit is a table from the company's own results, with its source page.
4. **Do the maths.** The server checks your numbers, not the AI.
5. **Get a scorecard.** You're scored on structure, hypothesis, maths, chart reading and synthesis. Each score quotes your own words as evidence, and you can download the card as an image.
6. **Track your progress.** The progress page shows your score over time, your weakest skill with a tip, and the next case to drill it.
7. **Admin case factory.** You paste text from a results report, the AI drafts a case, and the server checks that every exhibit number appears in the source before you publish it.
8. **Measured AI accuracy.** Every AI draft is scored before any edit. A benchmark redrafts all 12 cases from their official sources, and 98.3% of the numbers the AI wrote were in the source. See the live results at `/accuracy`, or run `npm run eval:factory`.

## Screenshots

| Case list | Sign in |
| --- | --- |
| ![Case list](docs/screenshots/cases.png) | ![Sign in](docs/screenshots/login.png) |

| Case room: stage bar and an unlocked exhibit | On a phone |
| --- | --- |
| ![Exhibit panel](docs/screenshots/exhibits.png) | ![Home on a phone](docs/screenshots/phone-home.jpg) ![Case list on a phone](docs/screenshots/phone-cases.jpg) |

The case room, scorecard and progress pages sit behind sign-in. The exhibit screenshot shows the real case room components rendered with the IndiGo case's data.

## Design: "Effloresce"

The design is a printed case file: warm paper, ink rules, square corners and typewriter-style labels. One orange gradient works as a highlighter, a band and the score bars. The motion follows the same idea:

- The highlighter swipes across like a marker pen.
- Rules draw themselves in.
- A rubber stamp thumps down: "UNLOCKED" on new exhibits, "SCORED" on scorecards, "CASE CLOSED" on the answer.

If your device asks for reduced motion, all of this is switched off.

The display font is Effloresce when it is installed on your device. It needs a paid web licence to be served, so everyone else sees Instrument Serif, which is free and looks similar. Body text is Geist, and numbers are set in Geist Mono.

## Tech

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui
- Supabase for accounts (email and password) and saved sessions:
  - Row-level security lets the browser read only your own rows.
  - All writes go through the server.
- Google Gemini through `@google/genai`. It falls back to a lighter model when the main one is busy.
- Recharts for the progress charts, and `next/og` for the scorecard image
- Vitest: 232 tests, covering the case data, answer-key safety, maths checking, stages, scoring and the API handlers

**Keeping the answer key safe:**
- The answer key stays on the server.
- The browser only ever gets allow-listed fields.
- The answer is revealed only when the case is finished.
- A leak guard blocks any interviewer reply that would give the answer away.

## Run it locally

You need Node.js 22 or newer, a free [Gemini API key](https://aistudio.google.com/apikey), and a Supabase project.

1. Install the dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your keys. Never commit `.env.local`.
3. Apply the SQL files in `supabase/migrations` to your Supabase project, in order.
4. Start the app:
   ```bash
   npm run dev
   ```
   On Windows PowerShell, use `npm.cmd run dev`.
5. Open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the test suite |
| `npm run lint` | Lints the code |
| `npm run build` | Builds for production |

To use the case factory, give your account the admin role in Supabase by setting `app_metadata.role` to `"admin"`.

## Disclaimer

Cases are simplified for practice. This is not investment advice, and LiveCase is not affiliated with any consulting firm or with the companies featured.
