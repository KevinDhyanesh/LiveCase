import "server-only";
import type { CaseSeed } from "./schema";

const NOV26 = {
  kind: "web" as const,
  doc: "Zepio, \"UPI statistics 2026\" (14 Dec 2026), quoting NPCI data",
  url: "https://zepio.io/blog/upi-statistics",
  slide: 1,
  pdfPage: 1,
};
const PIB = {
  kind: "web" as const,
  doc: "Press Information Bureau, \"UPI completes 10 glorious years\" (30 Apr 2026), quoting NPCI data",
  url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2257087&reg=48&lang=2",
  slide: 2,
  pdfPage: 2,
};

// Market sizing: estimate first, then test against NPCI data as quoted in the two sources.
// Transcription: sources/upi-market-sizing.txt ([page 1] and [page 2]).
export const upiMarketSizing: CaseSeed = {
  id: "upi-market-sizing",
  title: "How much do Indians pay shops by UPI each month?",
  company: "UPI payments market",
  caseType: "Market sizing",
  difficulty: "Medium",
  publishedOn: "2026-12-26",
  prompt:
    "A payments start-up earns money only when people pay shops and businesses, not when friends send each other money. Before you see any data, estimate the total value of UPI payments made to merchants in India in one month (November 2026). Build your estimate, then test it against the reported numbers.",
  timerMinutes: 20,
  exhibits: [
    {
      id: "total-upi",
      title: "All UPI payments by month",
      unlockTopics: ["total UPI", "number of transactions", "volume", "value", "growth", "last year", "size of UPI", "all payments"],
      columns: ["Metric", "November 2025", "November 2026"],
      rows: [
        ["Transactions (million)", "20,466.98", "24,715"],
        ["Value (₹ crore)", "26,31,632.63", "31,12,916.56"],
        ["Banks live on UPI", "684", "763"],
      ],
      unit: "as stated",
      source: NOV26,
    },
    {
      id: "merchant-vs-person",
      title: "Payments to merchants and to people, November 2026",
      unlockTopics: ["merchant payments", "P2M", "P2P", "shops", "person to person", "split", "segments", "ticket size", "average payment"],
      columns: ["Type", "Transactions (million)", "Value (₹ crore)"],
      rows: [
        ["Person to merchant", "15,481.75", "9,60,332.38"],
        ["Person to person", "9,233.25", "21,52,584.18"],
      ],
      unit: "as stated",
      source: NOV26,
    },
    {
      id: "small-payments",
      title: "How small UPI payments are, FY 2025-26",
      unlockTopics: ["payment size", "small payments", "below 500", "ticket bands", "distribution", "average", "sanity check", "digital payments share"],
      columns: ["Item", "Value"],
      rows: [
        ["Payments to merchants below ₹500", "86%"],
        ["Payments to people below ₹500", "59%"],
        ["UPI's share of India's digital payments", "85%"],
        ["Growth in UPI transactions over the year", "30.0%"],
        ["Growth in UPI value over the year", "20.59%"],
      ],
      unit: "share of the number of payments, unless stated",
      source: PIB,
    },
  ],
  checkpoints: [
    {
      id: "merchant-share-of-volume",
      question: "What share of the number of UPI payments in November 2026 went to merchants?",
      unit: "%",
      exhibitIds: ["total-upi", "merchant-vs-person"],
      answer: 62.6,
      tolerance: 0.5,
      workedAnswer: "15,481.75 ÷ 24,715 = 62.6% of payments went to merchants.",
    },
    {
      id: "merchant-share-of-value",
      question: "And what share of the total value of UPI payments went to merchants?",
      unit: "%",
      exhibitIds: ["total-upi", "merchant-vs-person"],
      answer: 30.8,
      tolerance: 0.5,
      workedAnswer: "9,60,332.38 ÷ 31,12,916.56 = 30.8% of the value, less than half their share of the count.",
    },
  ],
  rootCause:
    "Indians paid merchants about ₹9.6 lakh crore by UPI in November 2026, across roughly 15.5 billion payments of about ₹620 each. The trap is using the headline of about ₹31 lakh crore: merchants get 62.6% of the payments but only 30.8% of the value, because payments between people are far larger (about ₹2,330 each). Most merchant payments are tiny (86% were under ₹500 in FY 2025-26), so the average is pulled up by a small number of large ones. A good estimate builds from users × payments per user × average merchant payment, and keeps people-to-people transfers out.",
  rootCauseLeakPhrases: [
    "about ₹9.6 lakh crore",
    "only 30.8% of the value",
    "about ₹620 each",
    "payments between people are far larger",
  ],
  idealStructure: [
    "Define the market: UPI payments to merchants only, in India, by value, in one month.",
    "Build up: people who use UPI × merchant payments per person per month × average payment.",
    "Segment by type of spend (small daily shops, large bills, online) because the average payment differs a lot.",
    "Sanity check from the top: total UPI value × the merchant share, and value per person per month.",
  ],
  rubric: [
    "Structure: separates merchant payments from person-to-person ones, then a tree of users, payments per user and average payment, each with an assumption.",
    "Hypothesis: expects merchant payments to be more frequent but smaller than transfers between people.",
    "Maths: merchants get about 62.6% of the number of payments and about 30.8% of the value.",
    "Chart reading: spots the gap between the count and the value split, and that 86% of merchant payments are under ₹500.",
    "Synthesis: gives a number first (about ₹9.6 lakh crore a month), explains the gap to their own estimate, and says what small payments mean for a start-up's revenue.",
  ],
  modelAnswer:
    "About ₹9.6 lakh crore a month. A bottom-up estimate gets close: assume 40 crore active users making about 40 merchant payments a month at an average of ₹600, which gives ₹9.6 lakh crore (those three inputs are my assumptions, not reported figures). The data for November 2026 shows 15,481.75 million merchant payments worth ₹9,60,332 crore, about ₹620 each. The headline of ₹31 lakh crore would mislead the start-up: merchants get 62.6% of payments but only 30.8% of the value, because transfers between people are much larger. The mix matters too. In FY 2025-26, 86% of merchant payments were under ₹500, so a fee on every payment would earn very little on most of them. Next steps: size the slice of larger merchant payments separately, check which of them can carry a fee, and look at services such as credit or software for small shops, where revenue doesn't depend on payment size.",
};
