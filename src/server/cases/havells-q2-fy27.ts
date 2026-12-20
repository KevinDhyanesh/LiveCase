import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Havells India, Q2 FY27 unaudited financial results information update (standalone; filed with NSE, 22 Oct 2026)";
const URL = "https://nsearchives.nseindia.in/corporate/HAVELLS1_22102026141520_InfoUpdate_Q2_22102026.pdf";

// Every number below was read from the official results information update (standalone, ₹ crore).
// Transcription: sources/havells-q2-fy27.txt. PDF page = printed page + 1.
export const havellsQ2Fy27: CaseSeed = {
  id: "havells-q2-fy27",
  title: "Havells: a 35% growth quarter that didn't feel like one",
  company: "Havells India",
  caseType: "Profitability",
  difficulty: "Hard",
  publishedOn: "2026-12-20",
  prompt:
    "Havells, the electrical goods maker (switches, cables, fans, Lloyd ACs), grew net revenue 34.6% year on year in Q2 FY27. Net profit grew only 11.1%. The CEO wants to know what is eating the growth, and whether it's a real problem.",
  timerMinutes: 25,
  exhibits: [
    {
      id: "pnl-summary",
      title: "Quarterly P&L summary",
      unlockTopics: ["profit", "P&L", "margins", "contribution", "EBITDA", "other income", "costs", "advertising", "SG&A"],
      columns: ["Line", "Q2 FY26", "Q2 FY27", "YoY"],
      rows: [
        ["Net revenue", "4,767", "6,417", "34.6%"],
        ["Contribution", "958", "1,166", "21.7%"],
        ["Contribution margin", "20.1%", "18.2%", "–"],
        ["Add back: depreciation / amortisation", "105", "128", "–"],
        ["Advertising & sales promotion", "131", "136", "4.1%"],
        ["Other SG&A", "491", "582", "18.5%"],
        ["EBITDA", "442", "576", "30.5%"],
        ["EBITDA margin", "9.3%", "9.0%", "–"],
        ["Depreciation / amortisation", "105", "128", "–"],
        ["Other income (net)", "77", "28", "–"],
        ["Profit before tax", "414", "476", "15.1%"],
        ["Net profit", "317", "353", "11.1%"],
      ],
      unit: "₹ crore",
      note: "Contribution is stated after depreciation, so depreciation is added back to reach EBITDA. Q2 FY26 other income included a Rs 45.27 crores one-time gain on sale of land & building of the Faridabad facility.",
      source: { doc: DOC, url: URL, slide: 3, pdfPage: 4 },
    },
    {
      id: "segment-revenue",
      title: "Revenue by segment",
      unlockTopics: ["segments", "revenue by segment", "cables", "switchgear", "lighting", "Lloyd", "mix", "growth by business"],
      columns: ["Segment", "Q2 FY26", "Q2 FY27", "YoY"],
      rows: [
        ["Switchgears", "595", "782", "31.3%"],
        ["Cables", "2,028", "2,999", "47.9%"],
        ["Lighting & fixtures", "420", "449", "7.0%"],
        ["Electrical consumer durables", "968", "1,072", "10.7%"],
        ["Renewables", "133", "329", "147.8%"],
        ["Others", "144", "171", "19.3%"],
        ["Lloyd Consumer", "479", "615", "28.4%"],
        ["Total", "4,767", "6,417", "34.6%"],
      ],
      unit: "₹ crore",
      note: "Cables growth led by commodity-linked price increases and mix towards higher sized cable.",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 5 },
    },
    {
      id: "segment-margins",
      title: "Contribution margin by segment",
      unlockTopics: ["segment margins", "contribution margin", "aluminium", "commodity", "raw material", "pricing", "profitability by segment"],
      columns: ["Segment", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Switchgears", "37.3%", "38.1%"],
        ["Cables", "17.7%", "13.9%"],
        ["Lighting & fixtures", "30.5%", "26.6%"],
        ["Electrical consumer durables", "21.7%", "22.8%"],
        ["Renewables", "10.5%", "13.5%"],
        ["Lloyd Consumer", "1.7%", "2.6%"],
        ["Total", "20.1%", "18.2%"],
      ],
      unit: "% of segment net revenue",
      note: "Cables margin hit by aluminium price volatility (H1 cables margin ~15%, in line with the long-term average). Rest of the portfolio stable.",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 5 },
    },
  ],
  checkpoints: [
    {
      id: "cables-share",
      question: "What share of Havells' Q2 FY27 net revenue came from cables? Give a percentage.",
      unit: "%",
      exhibitIds: ["segment-revenue"],
      answer: 46.7,
      tolerance: 0.3,
      workedAnswer: "2,999 / 6,417 = 46.7% of revenue, up from 2,028 / 4,767 = 42.5% a year ago: the lowest-margin big segment is growing fastest.",
    },
    {
      id: "cables-margin-cost",
      question:
        "Cables' contribution margin fell from 17.7% to 13.9%. On Q2 FY27 cables revenue, how much contribution did that cost Havells, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["segment-revenue", "segment-margins"],
      answer: 114,
      tolerance: 3,
      workedAnswer: "2,999 × (17.7% − 13.9%) = 2,999 × 3.8% ≈ ₹114 crore of contribution lost to the cables margin drop.",
    },
  ],
  rootCause:
    "Two things, neither a demand problem. (1) Mix and commodity: cables, the lowest-margin large segment, grew 48% (largely commodity-linked price increases) to nearly half of revenue, and its contribution margin fell from 17.7% to 13.9% as aluminium prices fell during the quarter; that alone cost about ₹114 crore of contribution, so total contribution grew only 21.7%. Operating leverage (ad spend barely up) kept EBITDA growth at 30.5%. (2) A base effect: last year's other income included a one-time ₹45.27 crore land sale gain, so PBT grew only 15.1%. The rest of the portfolio held margins.",
  rootCauseLeakPhrases: [
    "neither a demand problem",
    "aluminium prices fell",
    "cost about ₹114 crore",
    "base effect",
  ],
  idealStructure: [
    "Walk revenue to net profit: contribution margin, operating costs (EBITDA), other income, tax.",
    "Contribution: split by segment into mix (who grew) and rate (whose margin moved).",
    "Separate commodity pass-through (price-led revenue) from real volume growth.",
    "Separate one-offs in other income from the underlying business.",
  ],
  rubric: [
    "Structure: revenue-to-profit walk plus a segment mix vs margin-rate split; not a generic framework.",
    "Hypothesis: suspects mix shift to cables and commodity effects early and tests it.",
    "Maths: cables 46.7% of revenue and about ₹114 crore of contribution lost.",
    "Chart reading: spots cables margin 17.7% to 13.9%, other income 77 to 28, and the one-time gain.",
    "Synthesis: answer first (mix + commodity + one-off, not demand), with actions on cables pricing/hedging and mix.",
  ],
  modelAnswer:
    "Profit lagged revenue for two reasons, and demand isn't one of them. First, mix and commodities: cables grew 48%, mostly through commodity-linked prices, and are now about 47% of revenue, but their contribution margin fell from 17.7% to 13.9% when aluminium prices fell, costing roughly ₹114 crore; total contribution grew only 22% while revenue grew 35%. Tight ad and overhead spending meant EBITDA still grew 30.5%. Second, last year's other income included a one-time ₹45 crore land-sale gain, which flatters the comparison. Recommendation: tighten commodity pass-through and hedging in cables (the margin should revert to about 15%), keep pushing higher-margin switchgear and consumer durables, and fix Lloyd's margin (2.6%), which is the real structural drag.",
};
