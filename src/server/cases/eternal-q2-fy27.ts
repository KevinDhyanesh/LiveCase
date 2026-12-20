import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Eternal (Zomato, Blinkit), Shareholders' Letter and Results Q2FY27, 21 Oct 2026 (filed with NSE)";
const URL = "https://nsearchives.nseindia.in/corporate/ZOMATO_21102026152512_SHLsigned.pdf";

// Every number below was read from the official shareholders' letter (₹ crore).
// Transcription: sources/eternal-q2-fy27.txt. PDF page = printed page + 2.
export const eternalQ2Fy27: CaseSeed = {
  id: "eternal-q2-fy27",
  title: "Eternal: food delivery company, or quick commerce company?",
  company: "Eternal (Zomato, Blinkit)",
  caseType: "Growth strategy",
  difficulty: "Medium",
  publishedOn: "2026-12-20",
  prompt:
    "Eternal, the parent of Zomato and Blinkit, grew its consumer order value (NOV) 54% year on year in Q2 FY27 and nearly tripled adjusted EBITDA. The board wants a view: which business is now driving Eternal, and where should the next rupee of investment go?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "consolidated-headline",
      title: "Consolidated headline results, Q2 FY27",
      unlockTopics: ["overall", "consolidated", "total", "revenue", "EBITDA", "cash", "company level", "growth"],
      columns: ["Metric", "Q2 FY27", "YoY"],
      rows: [
        ["NOV (B2C business)", "35,644", "54%"],
        ["Adjusted revenue", "24,621", "76% (58% like-for-like)"],
        ["Adjusted EBITDA", "666", "197%"],
        ["Closing cash balance", "16,475", "down 1,813 QoQ"],
      ],
      unit: "₹ crore",
      note: "Adjusted revenue growth is inflated by quick commerce's shift to a 1P (own-inventory) model, which books the full value of goods sold as revenue.",
      source: { doc: DOC, url: URL, slide: 2, pdfPage: 4 },
    },
    {
      id: "segment-scale-growth",
      title: "Order value and revenue by business, Q2 FY27",
      unlockTopics: ["segments", "Blinkit", "quick commerce", "food delivery", "Zomato", "going-out", "District", "Hyperpure", "NOV", "mix", "by business"],
      columns: ["Business", "NOV", "NOV growth", "Adjusted revenue", "Revenue growth"],
      rows: [
        ["Food delivery", "11,445", "21%", "3,879", "35%"],
        ["Quick commerce (Blinkit)", "20,940", "79%", "19,152", "94%"],
        ["Going-out (District)", "3,259", "58%", "304", "61%"],
        ["B2B supplies (Hyperpure)", "–", "–", "1,154", "13%"],
      ],
      unit: "₹ crore; growth year on year",
      source: { doc: DOC, url: URL, slide: 2, pdfPage: 4 },
    },
    {
      id: "segment-profitability",
      title: "Adjusted EBITDA by business, Q2 FY27",
      unlockTopics: ["profit", "profitability", "EBITDA", "margins", "losses", "unit economics", "which business makes money"],
      columns: ["Business", "Adjusted EBITDA", "As % of NOV", "Change vs last year"],
      rows: [
        ["Food delivery", "627", "5.5%", "+25%"],
        ["Quick commerce (Blinkit)", "184", "0.9%", "+340 crore"],
        ["Going-out (District)", "loss of 64", "-2.0%", "down 1 crore"],
        ["B2B supplies (Hyperpure)", "10", "0.9% of revenue", "+15 crore"],
      ],
      unit: "₹ crore",
      source: { doc: DOC, url: URL, slide: 2, pdfPage: 4 },
    },
  ],
  checkpoints: [
    {
      id: "qc-share-of-nov",
      question: "What share of Eternal's B2C NOV came from quick commerce in Q2 FY27? Give a percentage.",
      unit: "%",
      exhibitIds: ["consolidated-headline", "segment-scale-growth"],
      answer: 58.7,
      tolerance: 0.25,
      workedAnswer: "20,940 / 35,644 = 58.7%: Blinkit is now well over half of Eternal's consumer order value.",
    },
    {
      id: "qc-nov-last-year",
      question: "Quick commerce NOV grew 79% to ₹20,940 crore. Roughly what was it a year earlier, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["segment-scale-growth"],
      answer: 11698,
      tolerance: 25,
      workedAnswer:
        "20,940 / 1.79 ≈ ₹11,698 crore. A year ago Blinkit was about the size food delivery is today (₹11,445 crore); it has since almost doubled.",
    },
  ],
  rootCause:
    "Eternal is now mainly a quick commerce company. Blinkit is about 59% of consumer order value, growing 79% against food delivery's 21%, and it has turned EBITDA positive (₹184 crore, a ₹340 crore swing) though at a thin 0.9% of NOV. Food delivery is the profit engine (₹627 crore, 5.5% of NOV) but grows far more slowly than quick commerce. Headline revenue growth (76%) overstates things because of Blinkit's switch to an own-inventory model; like-for-like growth is 58%. So the next rupee should go to quick commerce margin and scale (density, private labels, ads), while food delivery is run for steady profit and going-out is kept on a short leash.",
  rootCauseLeakPhrases: [
    "mainly a quick commerce company",
    "next rupee should go",
    "short leash",
    "profit engine",
  ],
  idealStructure: [
    "Portfolio view: size, growth and profitability of each business (food delivery, quick commerce, going-out, Hyperpure).",
    "Quality of growth: separate accounting effects (1P revenue) from real order growth (NOV, like-for-like).",
    "Where returns are heading: margin trajectory of quick commerce vs maturity of food delivery.",
    "Investment decision with risks (competition, cash burn, thin margins).",
  ],
  rubric: [
    "Structure: a portfolio grid of size, growth and margin by business; not a generic framework.",
    "Hypothesis: suspects quick commerce is now the core and tests it with share and profitability.",
    "Maths: quick commerce 58.7% of NOV; its NOV was about ₹11,698 crore a year ago.",
    "Chart reading: spots the 1P revenue distortion (76% vs 58% like-for-like) and the margin gap (5.5% vs 0.9% of NOV).",
    "Synthesis: answer first (Blinkit is the core growth engine), invest there with conditions, keep food delivery profitable, risks named.",
  ],
  modelAnswer:
    "Eternal's centre of gravity has moved to quick commerce. Blinkit is about 59% of consumer order value (₹20,940 crore of ₹35,644 crore) and grew 79%, versus 21% for food delivery; a year ago it was only about the size food delivery is today. It also turned EBITDA positive at ₹184 crore, a ₹340 crore swing, but at 0.9% of NOV it earns far less per rupee than food delivery (5.5%). Don't read too much into the 76% revenue growth: the switch to an own-inventory model inflates it, and like-for-like growth is 58%. Recommendation: put the next rupee into Blinkit's margin path (store density, private labels, advertising income), run food delivery for steady profit, cap District's losses until it shows a path to breakeven, and watch cash, which fell ₹1,813 crore in the quarter.",
};
