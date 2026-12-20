import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Varun Beverages, Q3 & 9M CY2026 Results Presentation (filed with NSE, 30 Oct 2026)";
const URL = "https://nsearchives.nseindia.in/corporate/VBL_30102026115937_Presentation.pdf";

// Every number below was read from the official results presentation (consolidated, ₹ million).
// Transcription: sources/varun-beverages-q3-cy26.txt. PDF page = slide + 1. VBL reports by calendar year.
export const varunBeveragesQ3Cy26: CaseSeed = {
  id: "varun-beverages-q3-cy26",
  title: "Varun Beverages: a third more sales, an eighth more profit",
  company: "Varun Beverages",
  caseType: "Profitability",
  difficulty: "Hard",
  publishedOn: "2026-12-20",
  prompt:
    "Varun Beverages, PepsiCo's largest bottler outside the US, grew net revenue 33.2% year on year in July to September 2026 (its Q3 CY2026). Profit after tax grew only 13.5%. The CFO asks you to explain the gap and say which parts of it should worry the board.",
  timerMinutes: 25,
  exhibits: [
    {
      id: "volume-and-revenue",
      title: "Volumes, revenue and price per case, Q3 CY2026 (consolidated)",
      unlockTopics: ["revenue", "volume", "cases", "price", "realization", "growth drivers", "acquisition", "international", "India"],
      columns: ["Metric", "Q3 CY2025", "Q3 CY2026", "Growth"],
      rows: [
        ["Sales volume (million unit cases)", "275.3", "354.4", "28.7%"],
        ["Revenue: beverage sales", "47,667.9", "62,732.1", "31.6%"],
        ["Revenue: non-beverage sales", "1,939.0", "3,343.5", "72.4%"],
        ["Total revenue", "49,606.9", "66,075.6", "33.2%"],
        ["Realization per case, beverages (₹)", "173.1", "177.0", "2.2%"],
      ],
      unit: "₹ million unless stated",
      note: "Volume grew 22.5% in India and 39.9% in international territories. International volumes include 15.3 million cases from the acquisition of Twizza in South Africa.",
      source: { doc: DOC, url: URL, slide: 12, pdfPage: 13 },
    },
    {
      id: "pnl",
      title: "Consolidated profit and loss, Q3 CY2026",
      unlockTopics: ["profit", "P&L", "costs", "expenses", "EBITDA", "depreciation", "finance costs", "interest", "tax", "other income", "PAT"],
      columns: ["Line", "Q3 CY2025", "Q3 CY2026", "YoY"],
      rows: [
        ["Net revenues", "49,606.94", "66,075.58", "33.2%"],
        ["Cost of materials consumed", "19,374.15", "29,096.15", "50.2%"],
        ["Employee benefits expense", "5,642.14", "6,025.57", "6.8%"],
        ["Other expenses", "10,947.97", "14,789.19", "35.1%"],
        ["EBITDA", "11,404.08", "14,267.09", "25.1%"],
        ["Depreciation and amortisation", "3,123.57", "4,199.82", "34.5%"],
        ["Finance costs", "467.09", "716.91", "53.5%"],
        ["Other income", "1,475.63", "1198.62", "-18.8%"],
        ["Profit before tax", "9,272.29", "10,526.16", "13.5%"],
        ["Tax expense", "1,957.19", "2,220.24", "13.4%"],
        ["Net profit after tax", "7,315.10", "8,305.92", "13.5%"],
      ],
      unit: "₹ million",
      source: { doc: DOC, url: URL, slide: 11, pdfPage: 12 },
    },
    {
      id: "margin-commentary",
      title: "What management says moved margins",
      unlockTopics: ["gross margin", "packaging", "input costs", "raw material", "sugar", "margin", "EBITDA margin", "mix", "non-beverage"],
      columns: ["Item", "Value"],
      rows: [
        ["Gross margin, Q3 CY2026", "53.1%"],
        ["Change in gross margin", "down 334 bps"],
        ["Of which: packaging cost increase (geopolitical issues)", "about 300bps"],
        ["Of which: higher non-beverage sales in India (up 104%)", "about 100bps in India"],
        ["Sugar price increase", "about 16%"],
        ["Low/no-sugar share of India volume", "44% to 88%"],
        ["EBITDA margin, Q3 CY2026", "21.6% (down 140 bps)"],
      ],
      unit: "as stated by the company",
      note: "Higher depreciation and finance costs are primarily due to the Twizza acquisition and its debt funding; other income fell on relatively stable currencies.",
      source: { doc: DOC, url: URL, slide: 13, pdfPage: 14 },
    },
  ],
  checkpoints: [
    {
      id: "organic-volume-growth",
      question:
        "Strip out the 15.3 million cases that came from the Twizza acquisition. What was Varun Beverages' organic volume growth? Give a percentage.",
      unit: "%",
      exhibitIds: ["volume-and-revenue"],
      answer: 23.2,
      tolerance: 0.3,
      workedAnswer: "(354.4 − 15.3) / 275.3 − 1 = 339.1 / 275.3 − 1 ≈ 23.2% organic, versus 28.7% reported.",
    },
    {
      id: "da-plus-finance-increase",
      question:
        "By how much did depreciation plus finance costs rise year on year, in ₹ crore? (₹10 million = ₹1 crore.)",
      unit: "cr",
      exhibitIds: ["pnl"],
      answer: 132.6,
      tolerance: 1,
      workedAnswer:
        "(4,199.82 + 716.91) − (3,123.57 + 467.09) = 4,916.73 − 3,590.66 = ₹1,326.07 million ≈ ₹132.6 crore of extra below-EBITDA cost, mostly from the acquisition.",
    },
  ],
  rootCause:
    "Three things sit between 33% revenue growth and 13.5% PAT growth. (1) Gross margin fell 334 bps to 53.1%: packaging costs jumped on geopolitical supply issues (about 300 bps) and low-margin non-beverage sales grew 104% in India; volume leverage clawed back part, so EBITDA grew 25.1% with the margin down 140 bps to 21.6%. (2) The Twizza acquisition added depreciation and debt: D&A +34.5% and finance costs +53.5%, about ₹133 crore more. (3) Other income fell 18.8%. Underneath, organic volume growth was about 23% (not 28.7%), and pricing added only 2.2% per case. The worrying part is packaging cost and acquisition returns; the rest is mix and timing.",
  rootCauseLeakPhrases: [
    "three things sit between",
    "packaging costs jumped",
    "acquisition added depreciation",
    "organic volume growth was about 23",
  ],
  idealStructure: [
    "Walk the P&L from revenue to PAT: gross margin, operating costs (EBITDA), D&A, finance costs, other income, tax.",
    "Revenue growth = organic volume + acquired volume + price/mix.",
    "Gross margin: input costs (packaging, sugar) vs mix (low sugar, non-beverage sales).",
    "Separate structural issues (input costs, acquisition returns) from one-offs (currency).",
  ],
  rubric: [
    "Structure: a P&L walk from revenue to PAT plus a volume/price/acquisition split; not a generic framework.",
    "Hypothesis: suspects margin pressure and acquisition costs early and tests both.",
    "Maths: organic volume growth about 23.2%; D&A plus finance costs up about ₹132.6 crore.",
    "Chart reading: spots gross margin −334 bps, EBITDA margin −140 bps, D&A +34.5%, finance +53.5%, other income −18.8%.",
    "Synthesis: answer first, ranks what should worry the board, and gives actions on packaging cost, pricing and acquisition integration.",
  ],
  modelAnswer:
    "The gap comes from three layers. First, margins: gross margin fell 334 bps to 53.1% because packaging costs rose sharply (about 300 bps) and more low-margin non-beverage sales were made; strong volume leverage limited the EBITDA margin fall to 140 bps, so EBITDA still grew 25%. Second, the Twizza acquisition: depreciation (+34.5%) and finance costs (+53.5%) together rose about ₹133 crore. Third, other income fell 19% as currency gains faded. Organic volume growth was about 23% and price per case only +2.2%, so growth quality is good but price isn't covering cost inflation. What should worry the board: packaging costs (lock in supply contracts, lightweight packs, selective price increases) and the return on Twizza (deliver the merger synergies, pay down the acquisition debt). The other-income drop is not a concern.",
};
