import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Tata Consumer Products, Investor Presentation, October 2026 (Q2 FY27; filed with NSE, 26 Oct 2026)";
const URL = "https://nsearchives.nseindia.in/corporate/Sukhvinder_26102026170013_Investorpresentation_sd.pdf";

// Every number below was read from the official investor presentation (₹ crore).
// Transcription: sources/tata-consumer-q2-fy27.txt. PDF page = slide + 1.
export const tataConsumerQ2Fy27: CaseSeed = {
  id: "tata-consumer-q2-fy27",
  title: "Tata Consumer: beyond tea",
  company: "Tata Consumer Products",
  caseType: "Growth strategy",
  difficulty: "Medium",
  publishedOn: "2026-12-20",
  prompt:
    "Tata Consumer Products, best known for Tata Tea and Tata Salt, grew consolidated revenue 14% in Q2 FY27 while its India tea business barely moved. The CEO asks: where is our growth really coming from, and should we keep shifting money and attention away from tea?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "business-snapshot",
      title: "Revenue by business, Q2 FY27",
      unlockTopics: ["segments", "business units", "tea", "salt", "revenue by business", "international", "portfolio", "growth by segment"],
      columns: ["Business", "Revenue (₹ crore)", "Growth YoY", "Constant currency"],
      rows: [
        ["India Salt", "1,099", "15%", "–"],
        ["India Tea/Coffee", "1,244", "-1%", "–"],
        ["Growth businesses*", "1,438", "40%", "–"],
        ["International", "1,256", "7%", "-2%"],
        ["Non-branded", "659", "12%", "9%"],
        ["Consolidated", "5,661", "14%", "11%"],
      ],
      unit: "₹ crore",
      note: "*Growth businesses = Tata Sampann, Ready-to-Drink, Tata Soulfull, Vending, Capital Foods and Organic India (incl. overseas revenue). Segments don't add exactly to consolidated.",
      source: { doc: DOC, url: URL, slide: 6, pdfPage: 7 },
    },
    {
      id: "volume-and-drivers",
      title: "Volume and brand highlights, Q2 FY27",
      unlockTopics: ["volume", "price", "demand", "tea volumes", "Sampann", "RTD", "brands", "drivers", "Starbucks"],
      columns: ["Item", "Value"],
      rows: [
        ["India business underlying volume growth", "11%"],
        ["Salt volume growth", "9%"],
        ["India tea volume growth", "flat"],
        ["Tata Sampann revenue growth", "+57%"],
        ["Ready-to-drink revenue growth", "+47%"],
        ["Capital Foods + Organic India revenue growth", "+15%"],
        ["Tata Starbucks revenue growth", "15%"],
      ],
      unit: "year on year",
      source: { doc: DOC, url: URL, slide: 5, pdfPage: 6 },
    },
    {
      id: "consolidated-pnl",
      title: "Consolidated financial summary, Q2 FY27",
      unlockTopics: ["profit", "margins", "EBITDA", "profitability", "P&L", "financials", "net profit"],
      columns: ["Metric", "Q2 FY27", "Growth YoY", "Margin"],
      rows: [
        ["Revenue", "5,661", "14%", "–"],
        ["EBITDA", "794", "18%", "14.0%"],
        ["PBT (before exceptional items)", "632", "21%", "11.2%"],
        ["Net profit", "470", "16%", "8.3%"],
      ],
      unit: "₹ crore",
      note: "EBITDA margin expanded 40 bps year on year.",
      source: { doc: DOC, url: URL, slide: 8, pdfPage: 9 },
    },
    {
      id: "growth-share-trend",
      title: "Growth businesses as a share of India business",
      unlockTopics: ["mix", "trend", "share of revenue", "portfolio shift", "history", "growth businesses share"],
      columns: ["Period", "Share of India business"],
      rows: [
        ["FY21", "8%"],
        ["FY22", "10%"],
        ["FY23", "15%"],
        ["FY24", "18%"],
        ["FY25", "28%"],
        ["FY26", "31%"],
        ["Q2 FY26", "32%"],
        ["Q2 FY27", "38%"],
      ],
      unit: "% of India business revenue",
      source: { doc: DOC, url: URL, slide: 12, pdfPage: 13 },
    },
  ],
  checkpoints: [
    {
      id: "growth-base",
      question:
        "Growth businesses made ₹1,438 crore in Q2 FY27 after growing 40%. Roughly what did they make a year earlier, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["business-snapshot"],
      answer: 1027,
      tolerance: 8,
      workedAnswer: "1,438 / 1.40 ≈ ₹1,027 crore a year ago, so growth businesses added about ₹411 crore.",
    },
    {
      id: "share-of-growth",
      question:
        "Consolidated revenue grew 14% to ₹5,661 crore. Roughly what share of the company's total revenue increase came from the growth businesses? Give a percentage.",
      unit: "%",
      exhibitIds: ["business-snapshot"],
      answer: 59,
      tolerance: 1.5,
      workedAnswer:
        "Total added ≈ 5,661 − 5,661 / 1.14 ≈ 5,661 − 4,966 = ₹695 crore; growth businesses added ≈ ₹411 crore; 411 / 695 ≈ 59%. About 3/5 of all growth came from businesses that are only about a quarter of revenue.",
    },
  ],
  rootCause:
    "Growth is now driven by the newer 'growth businesses' (Sampann, ready-to-drink, Soulfull, Capital Foods, Organic India): they grew 40% and delivered roughly 59% of the company's total revenue increase, and now make up 38% of India business (from 8% in FY21). India tea, the historic core, is stagnant (volumes flat, revenue -1%), and international growth is mostly currency. The shift isn't hurting profitability: EBITDA margin rose 40 bps to 14.0%. So the answer is to keep shifting investment towards growth businesses while managing tea for cash and share, not abandoning it.",
  rootCauseLeakPhrases: [
    "roughly 59% of the company",
    "manage tea for cash",
    "managing tea for cash",
    "growth businesses delivered",
  ],
  idealStructure: [
    "Decompose revenue growth by business: who grew, how big are they, what share of total growth did each deliver.",
    "Separate volume, price and currency effects (tea volumes, international constant currency).",
    "Check profitability of the mix shift (margins).",
    "Decide on capital allocation: core (defend/cash) vs growth (invest), with risks.",
  ],
  rubric: [
    "Structure: revenue growth broken into business contributions plus volume/price/currency; a portfolio lens, not a generic 4P framework.",
    "Hypothesis: suspects growth businesses carry the growth while tea stalls, and tests it with numbers.",
    "Maths: growth businesses about ₹1,027 crore a year ago and about 59% of total growth.",
    "Chart reading: spots tea -1% with flat volumes, international -2% in constant currency, and the 8% to 38% mix trend.",
    "Synthesis: answer first (keep shifting, don't abandon tea), backed by margin data, with risks and next steps.",
  ],
  modelAnswer:
    "Most of Tata Consumer's growth now comes from its newer businesses. They grew 40% to ₹1,438 crore, adding about ₹411 crore, which is roughly 59% of the company's ₹695 crore revenue increase, from about a quarter of revenue. They are 38% of the India business, up from 8% in FY21. Meanwhile India tea is flat in volume and down 1% in revenue, and international's 7% growth is -2% in constant currency. The shift is not diluting profit: EBITDA margin rose 40 bps to 14%. Recommendation: keep moving investment to Sampann, ready-to-drink and the acquired brands, but run tea as a defended cash engine (protect share and pricing, cut cost) rather than starve it, and watch that newer businesses keep reaching scale profitability.",
};
