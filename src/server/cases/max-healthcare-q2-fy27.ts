import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Max Healthcare, Investor Presentation with Q2 FY27 results (filed with NSE, 2 Dec 2026)";
const URL = "https://nsearchives.nseindia.com/corporate/MAXHEALTH_02122026160448_SE_Intimation_Investor_Presentation.pdf";
const SOURCE = { doc: DOC, url: URL, slide: 22, pdfPage: 23 };

// Network figures (Max's own hospitals plus partner hospitals), as the company presents them.
// Transcription: sources/max-healthcare-q2-fy27.txt. PDF page = printed slide + 1.
export const maxHealthcareQ2Fy27: CaseSeed = {
  id: "max-healthcare-q2-fy27",
  title: "Max Healthcare: sales up, profit down. Is something wrong?",
  company: "Max Healthcare",
  caseType: "Profitability",
  difficulty: "Easy",
  publishedOn: "2027-01-01",
  prompt:
    "Max Healthcare runs one of India's largest hospital chains. In Q2 FY27 its net revenue grew 18%, but profit after tax fell from ₹554 crore to ₹448 crore. A worried board member asks: is the hospital business getting worse?",
  timerMinutes: 20,
  exhibits: [
    {
      id: "operations",
      title: "Revenue and running costs of the hospitals",
      unlockTopics: ["revenue", "operating costs", "direct costs", "overheads", "EBITDA", "operating profit", "margin", "operations"],
      columns: ["₹ crore", "Q2 FY26", "Q2 FY27", "Growth"],
      rows: [
        ["Net revenue", "2,580", "3,055", "18%"],
        ["Direct costs", "1,060", "1,241", "17%"],
        ["Indirect overheads", "826", "995", "20%"],
        ["Operating EBITDA", "694", "820", "18%"],
      ],
      unit: "₹ crore",
      source: SOURCE,
    },
    {
      id: "below-ebitda",
      title: "From operating profit to profit before tax",
      unlockTopics: ["interest", "finance cost", "depreciation", "profit before tax", "PBT", "new hospitals", "expansion", "below EBITDA"],
      columns: ["₹ crore", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Reported EBITDA", "677", "797"],
        ["Finance cost (net)", "41", "56"],
        ["Depreciation and amortisation", "122", "162"],
        ["Profit before tax", "514", "580"],
      ],
      unit: "₹ crore",
      note: "Reported EBITDA is operating EBITDA after staff share costs and a small accounting item. Depreciation is higher because of expansion projects at Max Mohali, Max Smart, Nanavati-Max and Max Lucknow.",
      source: SOURCE,
    },
    {
      id: "tax",
      title: "Tax and profit after tax",
      unlockTopics: ["tax", "one-time", "one-off", "exceptional", "last year", "base effect", "net profit", "profit after tax"],
      columns: ["₹ crore", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Tax", "(41), a credit", "132"],
        ["Profit after tax", "554", "448"],
      ],
      unit: "₹ crore; brackets mean tax was negative, so it added to profit",
      note: "Q2 FY26 included a one-time tax gain of ₹149 crore.",
      source: SOURCE,
    },
  ],
  checkpoints: [
    {
      id: "pbt-growth",
      question: "By what percentage did profit before tax grow from Q2 FY26 to Q2 FY27?",
      unit: "%",
      exhibitIds: ["below-ebitda"],
      answer: 12.8,
      tolerance: 0.3,
      workedAnswer: "(580 − 514) ÷ 514 = 66 ÷ 514 = 12.8%. Before tax, profit went up.",
    },
    {
      id: "pat-without-gain",
      question: "What would last year's Q2 profit after tax have been without the one-time tax gain, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["tax"],
      answer: 405,
      tolerance: 2,
      workedAnswer: "554 − 149 = ₹405 crore. Against that, this year's ₹448 crore is about 10.6% higher.",
    },
  ],
  rootCause:
    "No, the hospitals are healthy. Profit fell only because last year's Q2 had a one-time tax gain of ₹149 crore. Without it, last year's profit would have been ₹405 crore, so profit really grew about 10.6%. Revenue and operating EBITDA both grew 18% and profit before tax grew 12.8%. The one thing to watch is that profit before tax grew slower than operating profit, because expansion projects brought more depreciation (₹122 crore to ₹162 crore) and finance cost also rose.",
  rootCauseLeakPhrases: ["no, the hospitals are healthy", "because of a one-time tax gain", "because of last year's tax", "profit really grew", "only because last year", "would have been ₹405 crore"],
  idealStructure: [
    "Walk down the profit statement: revenue, running costs, operating profit, depreciation and interest, tax, profit after tax.",
    "Find the line where growth turns into a fall.",
    "Ask whether that line is a lasting change or a one-time item, this year or last year.",
    "Judge the business on the lines that repeat, then say what to watch.",
  ],
  rubric: [
    "Structure: walks down the profit statement in order instead of guessing at causes.",
    "Hypothesis: since revenue grew, suspects costs or a one-time item, and tests each in turn.",
    "Maths: profit before tax up about 12.8%, and last year's profit about ₹405 crore without the one-time gain.",
    "Chart reading: spots that tax was negative last year and that depreciation rose from ₹122 crore to ₹162 crore.",
    "Synthesis: answers the board member first (no, the business isn't getting worse), explains the one-time gain simply, and names one thing to watch.",
  ],
  modelAnswer:
    "No, the hospital business isn't getting worse. The fall comes from last year's tax, not this year's hospitals. In Q2 FY26 Max had a one-time tax gain of ₹149 crore. Take that out and last year's profit was ₹405 crore, so this year's ₹448 crore is about 10.6% higher. The business itself grew: revenue and operating EBITDA were both up 18%, and profit before tax rose 12.8%, from ₹514 crore to ₹580 crore. One thing to watch: profit before tax grew slower than operating profit, because expansion projects added depreciation (₹122 crore to ₹162 crore) and finance cost also rose from ₹41 crore to ₹56 crore. Recommendation: tell the board to judge the quarter on profit before tax, and track how quickly the new beds fill up, because that decides whether the extra cost pays off.",
};
