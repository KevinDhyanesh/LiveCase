import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "HDFC Bank, Q2FY27 Earnings Presentation (standalone, quarter ended 30 September 2026)";
const URL = "https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/pdf/about-us/financial-results/2026-2027/quarter-2/q2fy27-earnings-presentation.pdf";

// Every number below was read from the official earnings presentation (standalone, ₹ billion).
// Transcription: sources/hdfc-bank-q2-fy27.txt. PDF page = slide number.
export const hdfcBankQ2Fy27: CaseSeed = {
  id: "hdfc-bank-q2-fy27",
  title: "HDFC Bank: deposits surge, profit crawls",
  company: "HDFC Bank",
  caseType: "Profitability",
  difficulty: "Hard",
  publishedOn: "2026-12-26",
  prompt:
    "In July to September 2026, HDFC Bank's average deposits grew 16.8% on a year earlier, but its profit after tax grew only 4.7%, to about ₹19,510 crore. The CEO asks: why isn't all this growth turning into profit, and should we be worried?",
  timerMinutes: 30,
  exhibits: [
    {
      id: "income-statement",
      title: "Income statement, Q2 FY26 vs Q2 FY27",
      unlockTopics: ["profit", "income", "revenue", "costs", "operating expenses", "provisions", "bad loans", "P&L", "net interest income"],
      columns: ["Item", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Net interest income", "315.5", "346.2"],
        ["Other (non-interest) income", "143.5", "138.3"],
        ["Operating expenses", "179.8", "189.7"],
        ["Provisions for bad loans and other losses", "35.0", "35.7"],
        ["Profit before tax", "244.2", "259.1"],
        ["Profit after tax", "186.4", "195.1"],
      ],
      unit: "₹ billion (₹1 billion = ₹100 crore)",
      note: "Net interest income is what the bank earns on loans and investments minus what it pays on deposits and borrowings.",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 4 },
    },
    {
      id: "margin-drivers",
      title: "What the bank earns and pays on its money",
      unlockTopics: ["margin", "NIM", "interest rates", "yield", "cost of funds", "CASA", "current and savings accounts", "deposit mix", "spread"],
      columns: ["Metric", "Q2 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Yield on assets", "7.8%", "7.7%", "7.6%"],
        ["Cost of funds", "4.6%", "4.4%", "4.4%"],
      ],
      unit: "% a year",
      note: "Low-cost current and savings accounts (CASA) were 34% of deposits in March 2026 and 32% in September 2026.",
      source: { doc: DOC, url: URL, slide: 15, pdfPage: 15 },
    },
    {
      id: "other-income",
      title: "Other income by type",
      unlockTopics: ["other income", "fees", "treasury", "trading gains", "one-off", "non-interest income", "base effect", "foreign exchange"],
      columns: ["Type", "Q2 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Fees and commissions", "88", "85", "97"],
        ["Foreign exchange and derivatives", "16", "13", "16"],
        ["Treasury trading gains", "24", "4", "8"],
        ["Miscellaneous", "15", "27", "18"],
        ["Total other income", "144", "128", "138"],
      ],
      unit: "₹ billion",
      note: "Figures may not add up because of rounding.",
      source: { doc: DOC, url: URL, slide: 16, pdfPage: 16 },
    },
    {
      id: "balance-sheet",
      title: "Balance sheet, September 2025 vs September 2026",
      unlockTopics: ["balance sheet", "deposits", "loans", "advances", "cash", "borrowings", "where the money went", "loan to deposit", "liquidity"],
      columns: ["Item", "Sep 2025", "Sep 2026"],
      rows: [
        ["Deposits", "28,018", "33,274"],
        ["Borrowings", "5,096", "4,890"],
        ["Net loans (advances)", "27,464", "31,956"],
        ["Cash and equivalent", "1,652", "2,503"],
        ["Total assets", "40,030", "45,778"],
      ],
      unit: "₹ billion, end of quarter",
      source: { doc: DOC, url: URL, slide: 5, pdfPage: 5 },
    },
  ],
  checkpoints: [
    {
      id: "missing-interest-income",
      question:
        "If net interest income had grown as fast as average deposits (16.8%), how much higher would it have been in Q2 FY27 than it actually was, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["income-statement"],
      answer: 2230,
      tolerance: 60,
      workedAnswer: "315.5 × 1.168 = ₹368.5 billion. Minus the actual ₹346.2 billion = ₹22.3 billion, or about ₹2,230 crore.",
    },
    {
      id: "loan-to-deposit",
      question: "What was HDFC Bank's loan-to-deposit ratio at the end of September 2026? Give a percentage.",
      unit: "%",
      exhibitIds: ["balance-sheet"],
      answer: 96,
      tolerance: 0.3,
      workedAnswer: "31,956 ÷ 33,274 = 96.0%, down from 27,464 ÷ 28,018 = 98.0% a year earlier.",
    },
  ],
  rootCause:
    "Two things hide a healthier bank. First, a base effect: treasury trading gains fell from ₹24 billion to ₹8 billion, so other income shrank even though fees grew from ₹88 billion to ₹97 billion. Second, a thinner margin: net interest income grew 9.7% against 16.8% for average deposits, a gap worth about ₹2,230 crore. Yields on assets fell from 7.8% to 7.6%, as much as the cost of funds did, low-cost accounts slipped to 32% of deposits, and part of the new money sits in cash (up about half) while the loan-to-deposit ratio eased from 98% to 96%. Costs and bad loans are not the problem. The trading gains are noise; the margin is what to watch.",
  rootCauseLeakPhrases: [
    "treasury trading gains fell",
    "a base effect",
    "a thinner margin",
    "part of the new money sits in cash",
    "the margin is what to watch",
  ],
  idealStructure: [
    "Net interest income: volume (loans and deposits) × margin (yield on assets minus cost of funds).",
    "Other income: fees that repeat against trading gains that don't.",
    "Operating costs and provisions for bad loans.",
    "Balance sheet: how the new deposits were used (loans, cash, repaying borrowings) and what kind of deposits they are.",
  ],
  rubric: [
    "Structure: uses how a bank earns (interest margin, other income, costs, provisions), not a revenue-and-cost template for a shop.",
    "Hypothesis: separates a one-off fall in trading gains from a real squeeze in the interest margin, and tests both.",
    "Maths: about ₹2,230 crore of missing interest income, and a loan-to-deposit ratio of 96.0%.",
    "Chart reading: spots treasury gains of 24 falling to 8 while fees rise from 88 to 97, and cash growing faster than loans.",
    "Synthesis: answer first (part noise, part margin), rules out costs and bad loans, and says which margin numbers to track.",
  ],
  modelAnswer:
    "Don't panic, but fix the margin. Part of the weak profit growth is noise: treasury trading gains dropped from ₹24 billion to ₹8 billion, while fees, which repeat, grew from ₹88 billion to ₹97 billion. The real issue is that interest income isn't keeping up with deposits. It grew 9.7% against 16.8% for average deposits, and closing that gap would have added about ₹2,230 crore. Three things explain it: yields on assets fell as much as the cost of funds, low-cost current and savings accounts slipped from 34% to 32% of deposits since March, and new deposits partly went into cash, so the loan-to-deposit ratio eased from 98.0% to 96.0%. Costs rose about 5.5%, in line with revenue, and provisions barely moved, so neither is the cause. Next steps: put the extra cash into loans at sensible risk, push salary and business accounts to rebuild low-cost deposits, let expensive bulk deposits run off, and report profit without trading gains so the board sees the real trend.",
};
