import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "PI Industries, Investor Presentation, Q2 FY27 Result (filed with NSE, 4 Nov 2026)";
const URL = "https://nsearchives.nseindia.in/corporate/PIIND_04112026223344_presentation.pdf";

// Every number below was read from the official investor presentation (consolidated, ₹ million).
// Transcription: sources/pi-industries-q2-fy27.txt. PDF page = slide + 1.
export const piIndustriesQ2Fy27: CaseSeed = {
  id: "pi-industries-q2-fy27",
  title: "PI Industries: a small sales dip, a big profit drop",
  company: "PI Industries",
  caseType: "Profitability",
  difficulty: "Medium",
  publishedOn: "2026-12-20",
  prompt:
    "PI Industries, an agrochemicals and life-sciences company, saw consolidated revenue fall 9% year on year in Q2 FY27, but net profit fell 70%. The CEO wants to understand why profit fell so much more than sales, and what to do next.",
  timerMinutes: 25,
  exhibits: [
    {
      id: "quarterly-pnl",
      title: "Consolidated P&L summary by quarter",
      unlockTopics: ["profit", "P&L", "margins", "gross margin", "overheads", "costs", "EBITDA", "financials"],
      columns: ["Metric", "Q2 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Revenue", "18,723", "17,023", "17,018"],
        ["Gross margin", "57%", "57%", "49%"],
        ["Overheads", "5,306", "5,984", "6,091"],
        ["EBITDA", "5,434", "3,693", "2,362"],
        ["EBITDA margin", "29%", "22%", "14%"],
        ["Net profit", "4,093", "2,442", "1,222"],
      ],
      unit: "₹ million",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 5 },
    },
    {
      id: "revenue-split",
      title: "Revenue by market and business, Q2 FY27",
      unlockTopics: ["revenue", "segments", "exports", "domestic", "markets", "customers", "demand", "biologicals", "mix"],
      columns: ["Line", "Q2 FY26", "Q2 FY27", "Change"],
      rows: [
        ["Exports revenue", "14,739", "12,277", "16.7% down"],
        ["Domestic revenue", "3,984", "4,741", "19.0% up"],
      ],
      unit: "₹ million",
      note: "Agchem exports declined 18% (lower demand, genericization, pricing pressure). Domestic biologicals grew 45%+, global biologicals +250%, Health Sciences revenue +20%.",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 5 },
    },
    {
      id: "margin-drivers",
      title: "What management says moved margins and overheads",
      unlockTopics: ["input costs", "raw material", "pricing", "price pressure", "genericization", "overheads", "R&D", "investments", "energy"],
      columns: ["Driver", "Impact stated"],
      rows: [
        ["Gross margin: higher input cost", "5%"],
        ["Gross margin: pricing pressure (El Nino, genericization)", "not quantified"],
        ["Gross margin: cost escalation not passed through in exports", "not quantified"],
        ["Overheads: development of new businesses", "6%"],
        ["Overheads: R&D", "2%"],
        ["Overheads: new molecule launch expenses", "1%"],
        ["Overheads: energy cost", "3%"],
      ],
      unit: "as stated by the company",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 5 },
    },
  ],
  checkpoints: [
    {
      id: "export-share",
      question: "What share of PI's Q2 FY26 revenue came from exports? Give it as a percentage.",
      unit: "%",
      exhibitIds: ["revenue-split", "quarterly-pnl"],
      answer: 78.7,
      tolerance: 0.3,
      workedAnswer: "14,739 / 18,723 = 78.7% of revenue came from exports a year ago, so an export slump hits the whole company.",
    },
    {
      id: "gross-profit-lost",
      question:
        "Gross profit = revenue × gross margin. How much gross profit did PI lose year on year in Q2 FY27, in ₹ crore? (₹10 million = ₹1 crore.)",
      unit: "cr",
      exhibitIds: ["quarterly-pnl"],
      answer: 233,
      tolerance: 6,
      workedAnswer:
        "18,723 × 57% = 10,672 vs 17,018 × 49% = 8,339 (₹ million), a drop of about ₹2,333 million = ₹233 crore. Overheads also rose ₹79 crore (5,306 to 6,091), which together explain the ₹307 crore fall in EBITDA.",
    },
  ],
  rootCause:
    "Exports, nearly 79% of revenue, fell about 17% as global agchem demand weakened and products went generic, and PI chose not to pass higher input costs on to export customers. That cut gross margin from 57% to 49%. At the same time overheads kept rising (5,306 to 6,091) because PI is investing in new businesses, biologicals, R&D and launches. Lower gross profit plus higher fixed costs is operating leverage working in reverse, so EBITDA fell 57% and profit 70% on only a 9% revenue drop. Domestic and biologicals are growing but are still too small to offset.",
  rootCauseLeakPhrases: [
    "operating leverage working in reverse",
    "not to pass higher input costs",
    "too small to offset",
    "nearly 79% of revenue",
  ],
  idealStructure: [
    "Profit = revenue − costs; split revenue by market (exports vs domestic) and costs into variable (gross margin) and fixed (overheads).",
    "Revenue: which market fell, and is it volume or price?",
    "Gross margin: input costs vs pricing power.",
    "Overheads: growth investments vs inefficiency; operating leverage.",
  ],
  rubric: [
    "Structure: revenue by market plus a gross-margin vs overheads split; explains operating leverage, not a memorised framework.",
    "Hypothesis: suspects the export business and margin squeeze early and tests it.",
    "Maths: exports 78.7% of revenue a year ago; about ₹233 crore of gross profit lost.",
    "Chart reading: spots gross margin 57% to 49% and overheads rising while revenue falls.",
    "Synthesis: answer first, the 2-3 causes with numbers, and actions on exports pricing, cost and portfolio mix.",
  ],
  modelAnswer:
    "Profit fell 70% on a 9% sales drop because PI's biggest business shrank while its costs kept rising. Exports, about 79% of revenue a year ago, fell roughly 17% on weak global demand and genericization, and PI absorbed higher input costs rather than raise prices, so gross margin fell from 57% to 49% (about ₹233 crore less gross profit). Overheads rose ₹79 crore at the same time as PI invests in biologicals, R&D and new businesses. Recommendation: protect the export base (selective price increases where molecules are still differentiated, cost-down on inputs), phase non-critical overhead spend to the recovery, and keep scaling domestic and biologicals, which grew 19% and 45%+, to reduce dependence on export agchem.",
};
