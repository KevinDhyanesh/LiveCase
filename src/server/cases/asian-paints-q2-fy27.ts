import "server-only";
import type { CaseSeed } from "./schema";

const DOC =
  "Asian Paints, Investor Conference: Q2 and H1 FY27 Results (filed with BSE/NSE, 29 Oct 2026)";
const URL =
  "https://www.bseindia.com/xml-data/corpfiling/AttachLive/83b2bead-08c8-4789-a658-7985de0c772f.pdf";

// Every number below was read from the official investor presentation.
// Slide numbers are as printed on the slide; PDF page = slide + 1 (page 1 is the cover letter).
export const asianPaintsQ2Fy27: CaseSeed = {
  id: "asian-paints-q2-fy27",
  title: "Asian Paints: growth without profit",
  company: "Asian Paints",
  caseType: "Profitability",
  difficulty: "Easy",
  publishedOn: "2026-12-14",
  prompt:
    "Asian Paints grew standalone net sales 14.8% year on year in Q2 FY27 (July to September 2026), but PBDIT grew only 5.9%. The CEO wants to know why profitability is lagging growth, and what to do about it. How would you approach this?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "standalone-summary",
      title: "Standalone financials, Q2 FY26 vs Q2 FY27",
      unlockTopics: [
        "revenue",
        "sales",
        "profit",
        "PBDIT",
        "EBITDA",
        "costs",
        "P&L",
        "financials",
      ],
      columns: ["Metric", "Q2 FY26", "Q2 FY27", "Change"],
      rows: [
        ["Net sales", 7336, 8424, "+14.8%"],
        ["Gross contribution", 3227, 3426, "+6%"],
        ["PBDIT", 1360, 1440, "+5.9%"],
        ["PAT", 956, 1096, "+14.6%"],
      ],
      unit: "₹ crore",
      source: { doc: DOC, url: URL, slide: 25, pdfPage: 26 },
    },
    {
      id: "gross-margin-trend",
      title: "Standalone gross margin by quarter",
      unlockTopics: [
        "gross margin",
        "raw material",
        "input costs",
        "material costs",
        "COGS",
        "inflation",
        "pricing power",
      ],
      columns: ["Quarter", "Gross margin"],
      rows: [
        ["Q2 FY25", "41.0%"],
        ["Q3 FY25", "43.0%"],
        ["Q4 FY25", "44.9%"],
        ["Q1 FY26", "43.2%"],
        ["Q2 FY26", "43.7%"],
        ["Q3 FY26", "44.9%"],
        ["Q4 FY26", "45.6%"],
        ["Q1 FY27", "43.8%"],
        ["Q2 FY27", "40.3%"],
      ],
      unit: "% of net sales",
      source: { doc: DOC, url: URL, slide: 24, pdfPage: 25 },
    },
    {
      id: "decorative-volume",
      title: "Decorative business (India): volume growth by quarter",
      unlockTopics: [
        "volume",
        "demand",
        "price",
        "price increase",
        "mix",
        "decorative",
        "customers",
        "market share",
      ],
      columns: ["Quarter", "Volume growth (YoY)"],
      rows: [
        ["Q1 FY25", "7.1%"],
        ["Q2 FY25", "-0.5%"],
        ["Q3 FY25", "1.6%"],
        ["Q4 FY25", "1.8%"],
        ["Q1 FY26", "3.9%"],
        ["Q2 FY26", "10.9%"],
        ["Q3 FY26", "7.9%"],
        ["Q4 FY26", "12.4%"],
        ["Q1 FY27", "9.0%"],
        ["Q2 FY27", "6.4%"],
      ],
      unit: "% year on year",
      note: "Q2 FY27 decorative revenue grew 14.5%, driven by 6.4% volume growth and aided by pricing actions (stated on PDF page 18).",
      source: { doc: DOC, url: URL, slide: 14, pdfPage: 15 },
    },
  ],
  checkpoints: [
    {
      id: "pbdit-margin",
      question:
        "Using the standalone financials, what was the PBDIT margin in Q2 FY27? Give it as a percentage of net sales.",
      unit: "%",
      exhibitIds: ["standalone-summary"],
      answer: 17.1,
      tolerance: 0.2,
      workedAnswer:
        "1,440 / 8,424 = 17.1% in Q2 FY27, versus 1,360 / 7,336 = 18.5% in Q2 FY26: about 1.4 points (144 bps) lower.",
    },
    {
      id: "gross-profit-lost",
      question:
        "If gross margin had stayed at Q2 FY26's 43.7% instead of falling to 40.3%, how much more gross profit would Asian Paints have made on Q2 FY27 sales, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["standalone-summary", "gross-margin-trend"],
      answer: 286,
      tolerance: 10,
      workedAnswer:
        "8,424 × (43.7% − 40.3%) = 8,424 × 3.4% ≈ ₹286 crore of gross profit lost to the margin drop.",
    },
  ],
  rootCause:
    "Gross margin fell 339 bps (43.7% to 40.3%) because higher-cost inventory from steep raw material inflation in Q1 FY27 flowed through in Q2, and calibrated price increases (about 12%) offset only part of it. Volume was healthy (+6.4%), so this is a cost pass-through problem, not a demand problem. Cost optimisation partly offset it, so PBDIT margin fell only 144 bps.",
  rootCauseLeakPhrases: [
    "higher-cost inventory",
    "pass-through problem",
    "cost pass-through",
    "inflation in Q1 FY27 flowed through",
  ],
  idealStructure: [
    "Split profit into revenue and costs; revenue is growing, so focus on costs.",
    "Split costs into raw material (gross margin) and operating costs (employee, ads, other).",
    "Check gross margin trend; separate input-cost inflation from price realisation and mix.",
    "Check demand (volume) to rule out a demand problem.",
  ],
  rubric: [
    "Structure: profit = revenue − costs, MECE cost buckets, not a memorised generic framework.",
    "Hypothesis: names raw material inflation / pass-through lag early and tests it.",
    "Maths: PBDIT margin 17.1% and ≈ ₹286 crore gross profit lost.",
    "Chart reading: spots the 43.7% → 40.3% year-on-year gross margin drop (and the sharp fall from 43.8% in Q1) with healthy volume.",
    "Synthesis: answer first, the 2-3 reasons, and concrete next steps (pricing, sourcing, formulation).",
  ],
  modelAnswer:
    "Profitability is lagging because gross margin dropped 339 bps to 40.3%: steep raw material inflation in Q1 FY27 reached the P&L in Q2 through higher-cost inventory, and calibrated price hikes (about 12%) offset only part of it. Demand is not the issue (decorative volume +6.4%, value +14.5%). Cost optimisation held PBDIT margin to a 144 bps fall (17.1% vs 18.5%). Recommendation: keep calibrated price increases going while watching volume, push sourcing and formulation efficiencies, and consider backward integration into key inputs to cut exposure to input-cost swings.",
};
