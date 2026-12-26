import "server-only";
import type { CaseSeed } from "./schema";

const PR = "Sun Pharma, press release \"Sun Pharma signs Definitive Agreement to Acquire Organon\" (27 Apr 2026)";
const PR_URL = "https://sunpharma.com/wp-content/uploads/2026/04/PR-Sun-Organon-announcement-Apr-26.pdf";
const DECK = "Sun Pharma, filing on completion of the Organon acquisition, with investor presentation (11 Dec 2026)";
const DECK_URL = "https://sunpharma.com/wp-content/uploads/2026/12/Sun-Organon-Completion-SE-Intimation.pdf";

// M&A: was the Organon deal a good one? Every number is from Sun Pharma's own documents.
// Transcription: sources/sun-pharma-organon.txt. In the December filing, PDF page = slide + 4.
export const sunPharmaOrganon: CaseSeed = {
  id: "sun-pharma-organon",
  title: "Sun Pharma buys Organon: smart deal or too much debt?",
  company: "Sun Pharma",
  caseType: "M&A",
  difficulty: "Hard",
  publishedOn: "2026-12-26",
  prompt:
    "In December 2026, Sun Pharma completed its purchase of Organon, a global women's health and medicines company, in a deal that values the whole business, including its debt, at US$ 11.75 billion. An investor asks: did Sun pay a sensible price, and what has to go right for this deal to work?",
  timerMinutes: 30,
  exhibits: [
    {
      id: "organon-financials",
      title: "Organon's finances when the deal was signed (year to December 2025)",
      unlockTopics: ["Organon", "target", "revenue", "EBITDA", "earnings", "price", "valuation", "multiple", "Organon's debt"],
      columns: ["Item", "Value"],
      rows: [
        ["Revenue (US$ billion)", "6.2"],
        ["Adjusted EBITDA (US$ billion)", "1.9"],
        ["Debt (US$ billion)", "8.6"],
        ["Cash (US$ million)", "574"],
      ],
      unit: "as stated",
      note: "Sun paid with its own cash and bank loans, not new shares.",
      source: { doc: PR, url: PR_URL, slide: 2, pdfPage: 2 },
    },
    {
      id: "side-by-side",
      title: "Sun and Organon side by side (year to September 2026)",
      unlockTopics: ["strategic fit", "comparison", "growth", "margins", "business mix", "women's health", "biosimilars", "innovative medicines", "Sun"],
      columns: ["Item", "Sun", "Organon"],
      rows: [
        ["Revenue (US$ billion)", "6.6", "6.1"],
        ["EBITDA margin", "29.5%", "28.9%"],
        ["Operating cash flow (US$ billion)", "1.4", "1.1"],
        ["Revenue trend", "~15x since FY10", "steady over last 5 years"],
      ],
      unit: "as stated",
      note: "Of Organon's sales, 55% are established brands, 32% women's health and other innovative medicines, and 13% biosimilars. Organon's margin is adjusted.",
      source: { doc: DECK, url: DECK_URL, slide: 6, pdfPage: 10 },
    },
    {
      id: "savings-plan",
      title: "What Sun expects to gain",
      unlockTopics: ["synergies", "cost savings", "integration", "procurement", "supply chain", "revenue synergies", "cross-sell", "benefits"],
      columns: ["Item", "Company target"],
      rows: [
        ["Yearly cost savings (US$ million)", "350+"],
        ["Time to get there", "2-4 years"],
        ["Where from", "procurement, supply chain and corporate costs"],
        ["Extra revenue from combining", "potential mentioned, no figure given"],
      ],
      unit: "as stated",
      source: { doc: DECK, url: DECK_URL, slide: 11, pdfPage: 15 },
    },
    {
      id: "combined-debt",
      title: "Debt and cash flow of the combined company",
      unlockTopics: ["debt", "leverage", "net debt", "funding", "cash flow", "repayment", "risk", "balance sheet", "interest"],
      columns: ["Item", "Value"],
      rows: [
        ["EBITDA (US$ billion)", "3.7"],
        ["Net debt (US$ billion)", "8.1"],
        ["Net debt ÷ EBITDA", "2.2x"],
        ["Yearly operating cash flow (US$ billion)", "2.5"],
      ],
      unit: "as stated",
      source: { doc: DECK, url: DECK_URL, slide: 25, pdfPage: 29 },
    },
  ],
  checkpoints: [
    {
      id: "earnings-yield",
      question:
        "What percentage of the US$ 11.75 billion deal value does Organon earn back each year in adjusted EBITDA? Give one decimal place.",
      unit: "%",
      exhibitIds: ["organon-financials"],
      answer: 16.2,
      tolerance: 0.3,
      workedAnswer: "1.9 ÷ 11.75 = 16.2% a year. Put the other way, the price is about 6.2 times EBITDA.",
    },
    {
      id: "synergy-uplift",
      question:
        "If Sun reaches US$ 350 million of yearly cost savings, by what percentage would that raise Organon's adjusted EBITDA of US$ 1.9 billion?",
      unit: "%",
      exhibitIds: ["organon-financials", "savings-plan"],
      answer: 18.4,
      tolerance: 0.4,
      workedAnswer: "350 ÷ 1,900 = 18.4%. EBITDA would be US$ 2.25 billion, so the price falls to about 5.2 times EBITDA.",
    },
  ],
  rootCause:
    "The price is sensible: about 6.2 times EBITDA, a 16.2% yearly EBITDA return, falling to about 5.2 times if the US$ 350 million of savings arrives. The low price has a reason: Organon's sales have been flat for five years, more than half come from established brands, and it carried US$ 8.6 billion of debt on US$ 1.9 billion of EBITDA. So the deal is a bet on execution. Combined net debt of US$ 8.1 billion is 2.2 times EBITDA and a little over three years of operating cash flow, which is manageable only if Organon's sales hold steady while Sun cuts costs and pays debt down.",
  rootCauseLeakPhrases: [
    "the price is sensible",
    "about 6.2 times EBITDA",
    "a bet on execution",
    "the low price has a reason",
  ],
  idealStructure: [
    "Strategic fit: what Organon adds (women's health, biosimilars, new countries) that Sun lacks.",
    "Price: deal value against Organon's EBITDA, and why it might be cheap (growth, debt).",
    "Synergies: size and timing of cost savings against the price, with revenue gains treated as a bonus.",
    "Funding and risk: debt against EBITDA and cash flow, falling sales, integration of two similar-sized companies.",
  ],
  rubric: [
    "Structure: covers fit, price, synergies, and debt with integration risk, and links them to the investor's question.",
    "Hypothesis: asks why the price looks low and connects it to flat sales and heavy debt.",
    "Maths: adjusted EBITDA is about 16.2% of the deal value a year, and savings would lift it by about 18.4%.",
    "Chart reading: sees that Organon is nearly Sun's size (6.1 against 6.6) with a similar margin but no growth, and net debt at 2.2x.",
    "Synthesis: a clear verdict first, two or three things that must go right, a warning sign to track, and next steps.",
  ],
  modelAnswer:
    "It's a sensible price for a deal that is hard to run. Organon earns US$ 1.9 billion of adjusted EBITDA on a US$ 11.75 billion price: a 16.2% yearly return, or about 6.2 times EBITDA. The promised US$ 350 million of savings would add 18.4% and bring that to about 5.2 times. It is cheap for a reason: sales have been flat for five years, 55% come from established brands, and it carried US$ 8.6 billion of debt. The fit is good, because Sun gains women's health, biosimilars and more countries at a margin close to its own (28.9% against 29.5%). Debt is the main risk. Combined net debt is US$ 8.1 billion, 2.2 times EBITDA, or a little over three years of today's operating cash flow before any dividends or new investment. Three things must go right: Organon's sales must not shrink, the savings must arrive within the 2 to 4 years, and cash must go to debt first. I'd track Organon's sales and net debt every quarter, lock in the procurement savings in year one, and hold off on another big deal until net debt is well below 2 times EBITDA.",
};
