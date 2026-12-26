import "server-only";
import type { CaseSeed } from "./schema";

const RELEASE = {
  kind: "web" as const,
  doc: "Maruti Suzuki, press release \"Financial Results: Q2 and H1, FY 2026-27\" (27 Oct 2026)",
  url: "https://www.marutisuzuki.com/corporate/media/press-releases/2026/october/maruti-suzuki-india-limited-financial-results-q2-and-h1-fy-2026-27",
  slide: 1,
  pdfPage: 1,
};
const NEWS = {
  kind: "web" as const,
  doc: "Kotak Neo, report on Maruti Suzuki's Q2 FY27 results (Oct 2026)",
  url: "https://www.kotakneo.com/news/stocks/maruti-suzuki-q2-results-show-profit-fall-despite-revenue-growth/",
  slide: 2,
  pdfPage: 2,
};
const CALL = {
  kind: "web" as const,
  doc: "AlphaStreet, transcript of Maruti Suzuki's Q2 FY27 earnings call (27 Oct 2026)",
  url: "https://alphastreet.com/india/maruti-suzuki-india-limited-maruti-q2-2027-earnings-call-transcript/",
  slide: 3,
  pdfPage: 3,
};

// Transcription: sources/maruti-suzuki-q2-fy27.txt ([page 1] to [page 3] are the three sources).
export const marutiSuzukiQ2Fy27: CaseSeed = {
  id: "maruti-suzuki-q2-fy27",
  title: "Maruti Suzuki: record car sales, shrinking profit",
  company: "Maruti Suzuki",
  caseType: "Profitability",
  difficulty: "Medium",
  publishedOn: "2026-12-26",
  prompt:
    "Maruti Suzuki sold more cars in July to September 2026 than in any quarter before. Net sales grew 26% to ₹50,616 crore, yet net profit fell 27% to ₹2,415 crore. The CEO asks: why are we earning less while selling more, and what should we do about it?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "headline-results",
      title: "Headline results, Q2 FY26 vs Q2 FY27",
      unlockTopics: ["profit", "sales", "EBIT", "operating profit", "net profit", "P&L", "margins", "financials"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Net sales", "401,358", "506,155"],
        ["Operating profit (EBIT)", "33,820", "28,037"],
        ["Net profit", "33,028", "24,149"],
      ],
      unit: "₹ million",
      note: "The company also reported mark-to-market losses on invested surplus, which lowered non-operating income.",
      source: RELEASE,
    },
    {
      id: "volumes",
      title: "Cars sold, Q2 FY26 vs Q2 FY27",
      unlockTopics: ["volume", "units", "cars sold", "domestic", "exports", "demand", "price per car", "revenue drivers"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Total cars sold", "550,874", "696,654"],
        ["Domestic sales against last year", "–", "up 33.6%"],
        ["Exports against last year", "–", "down 2.1%"],
      ],
      unit: "cars, unless stated",
      source: NEWS,
    },
    {
      id: "material-costs",
      title: "Material costs and EBITDA, Q2 FY26 vs Q2 FY27",
      unlockTopics: ["material cost", "raw material", "commodity", "steel", "gross margin", "cost breakdown", "EBITDA", "input costs"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Net sales (₹ crore)", "40,135.8", "50,615.5"],
        ["Material costs, share of net sales", "75.7%", "79.9%"],
        ["EBITDA (₹ crore)", "5,084.8", "4,763.3"],
      ],
      unit: "as stated",
      source: NEWS,
    },
    {
      id: "quarter-on-quarter-drivers",
      title: "What moved operating EBITDA margin from Q1 to Q2 FY27",
      unlockTopics: ["price increase", "pricing", "discounts", "foreign exchange", "employee cost", "fixed costs", "margin drivers", "sequential", "recovery", "management commentary"],
      columns: ["Driver", "Helped or hurt", "Size (basis points)"],
      rows: [
        ["Higher selling prices", "helped", "about 80"],
        ["Fixed costs spread over more stock", "helped", "about 60"],
        ["Lower employee cost", "helped", "about 30"],
        ["Cost reduction", "helped", "about 20"],
        ["Other expenses (overheads, marketing)", "hurt", "about 50"],
        ["Adverse foreign exchange", "hurt", "about 40"],
        ["Higher commodity prices", "hurt", "about 30"],
      ],
      unit: "basis points of net sales, as described on the call",
      note: "Prices were raised in three rounds, a little over 1% in total. Discounts were flat. The rounded effects don't add up exactly to the change in margin.",
      source: CALL,
    },
  ],
  checkpoints: [
    {
      id: "ebit-margin",
      question: "What was Maruti's EBIT margin in Q2 FY27? Give a percentage to one decimal place.",
      unit: "%",
      exhibitIds: ["headline-results"],
      answer: 5.5,
      tolerance: 0.2,
      workedAnswer: "28,037 ÷ 506,155 = 5.5%, down from 33,820 ÷ 401,358 = 8.4% a year earlier.",
    },
    {
      id: "extra-material-cost",
      question:
        "If material costs had stayed at last year's share of net sales, how much less would Maruti have spent on materials in Q2 FY27, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["material-costs"],
      answer: 2126,
      tolerance: 60,
      workedAnswer: "(79.9% − 75.7%) × ₹50,615.5 crore = 4.2% × 50,615.5 = about ₹2,126 crore.",
    },
  ],
  rootCause:
    "Demand is not the problem: volume grew 26.5% and net sales grew almost exactly as fast, so revenue per car was flat. Material costs rose from 75.7% to 79.9% of net sales, about ₹2,126 crore of extra cost in the quarter, because commodity prices jumped after the West Asia conflict. Prices went up only a little over 1% in total, so most of that was not passed on. Spreading fixed costs over more cars cushioned part of it, but the EBIT margin still fell from 8.4% to 5.5%. Lower non-operating income (mark-to-market losses) then pushed net profit down further than EBIT.",
  rootCauseLeakPhrases: [
    "material costs rose from 75.7%",
    "most of that was not passed on",
    "revenue per car was flat",
    "commodity prices jumped",
  ],
  idealStructure: [
    "Revenue: number of cars × net sales per car, to see whether growth came with weaker pricing.",
    "Material cost per car: commodities, foreign exchange, model mix.",
    "Other operating costs: employees, overheads, marketing, and how far volume spreads the fixed part.",
    "Below operating profit: non-operating income and tax.",
  ],
  rubric: [
    "Structure: splits revenue into volume and revenue per car, separates material from other costs, and checks items below EBIT.",
    "Hypothesis: suspects input costs rising faster than prices, not weak demand, and asks for the material cost data to test it.",
    "Maths: EBIT margin about 5.5% (from 8.4%) and about ₹2,126 crore of extra material cost.",
    "Chart reading: sees volume and net sales growing at the same pace, and material costs up from 75.7% to 79.9% of sales.",
    "Synthesis: answer first (cost squeeze, not demand), says prices rose only a little over 1%, and gives concrete steps on pricing and sourcing.",
  ],
  modelAnswer:
    "Maruti has a cost problem, not a demand problem. Cars sold rose 26.5% and net sales rose about as much, so each car brought in roughly the same revenue as last year. But materials now take 79.9% of net sales against 75.7%, which cost about ₹2,126 crore extra in the quarter. Price increases have added only a little over 1%, so the EBIT margin fell from 8.4% to 5.5%, even with fixed costs spread over more cars. Net profit fell further because non-operating income was also lower. Next steps: with about 200,000 orders pending, raise prices in small steps on the models with the longest waiting lists; agree commodity-linked contracts or hedges for the biggest inputs; speed up cost reduction and local sourcing to cut foreign exchange exposure; and track material cost per car every month. If commodity prices ease, the higher volume should turn into profit quickly.",
};
