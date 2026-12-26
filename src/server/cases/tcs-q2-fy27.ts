import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "TCS, Financial Results Quarter II FY 2026-27, Fact Sheet (8 Oct 2026)";
const URL = "https://www.tcs.com/content/dam/tcs/investor-relations/financial-statements/2026-27/q2/Presentations/Q2%202026-27%20Fact%20Sheet.pdf";

// Every number below is from the official fact sheet. Transcription: sources/tcs-q2-fy27.txt.
export const tcsQ2Fy27: CaseSeed = {
  id: "tcs-q2-fy27",
  title: "TCS: is double-digit growth really back?",
  company: "Tata Consultancy Services (TCS)",
  caseType: "Growth",
  difficulty: "Medium",
  publishedOn: "2026-12-26",
  prompt:
    "TCS reported revenue of ₹73,188 crore for July to September 2026, up 11.2% on a year earlier. Suppose a board member says double-digit growth is back and wants to hire and spend to match. Is the growth real, where does it come from, and what would you tell the board?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "five-quarter-pnl",
      title: "Revenue and profit by quarter",
      unlockTopics: ["revenue", "profit", "margin", "operating income", "net income", "trend", "P&L", "financials"],
      columns: ["Metric", "Q2 FY26", "Q3 FY26", "Q4 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Revenue", "657,990", "670,870", "706,980", "722,750", "731,880"],
        ["Operating income", "165,650", "168,890", "178,700", "173,170", "175,530"],
        ["Operating margin", "25.2%", "25.2%", "25.3%", "24.0%", "24.0%"],
        ["Net income", "129,040", "134,380", "137,180", "138,490", "138,840"],
      ],
      unit: "₹ million, unless stated",
      note: "Q2 FY26, Q3 FY26 and Q1 FY27 exclude exceptional items.",
      source: { doc: DOC, url: URL, slide: 5, pdfPage: 5 },
    },
    {
      id: "growth-three-ways",
      title: "The same quarter's growth, measured three ways",
      unlockTopics: ["currency", "exchange rate", "rupee", "dollar", "constant currency", "real growth", "organic growth", "underlying growth", "volume"],
      columns: ["Measure", "Against last quarter", "Against last year"],
      rows: [
        ["In rupees", "1.3%", "11.2%"],
        ["In US dollars", "0.2%", "2.4%"],
        ["In constant currency", "0.5%", "2.8%"],
      ],
      unit: "revenue growth, Q2 FY27",
      note: "Constant currency removes the effect of exchange rate changes.",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 4 },
    },
    {
      id: "growth-by-market",
      title: "Growth by market, Q2 FY27",
      unlockTopics: ["geography", "regions", "markets", "North America", "US", "UK", "Europe", "India", "where growth comes from"],
      columns: ["Market", "Share of revenue", "Yearly growth, constant currency", "Yearly growth, rupees"],
      rows: [
        ["North America", "48.3%", "1.5%", "10.2%"],
        ["UK", "17.8%", "4.5%", "13.2%"],
        ["Continental Europe", "15.2%", "3.3%", "10.6%"],
        ["Asia Pacific", "8.6%", "4.1%", "15.6%"],
        ["India", "5.5%", "6.0%", "6.2%"],
        ["Middle East and Africa", "2.5%", "2.0%", "13.0%"],
        ["Latin America", "2.1%", "1.7%", "19.5%"],
      ],
      unit: "%",
      source: { doc: DOC, url: URL, slide: 8, pdfPage: 8 },
    },
    {
      id: "growth-by-industry",
      title: "Growth by client industry, Q2 FY27",
      unlockTopics: ["industry", "verticals", "sectors", "BFSI", "banking clients", "consumer", "manufacturing", "clients", "demand"],
      columns: ["Industry", "Share of revenue", "Yearly growth, constant currency"],
      rows: [
        ["Banking, financial services and insurance", "32.8%", "3.9%"],
        ["Consumer business", "14.9%", "-1.0%"],
        ["Regional markets and others", "12.4%", "3.6%"],
        ["Life sciences and healthcare", "10.3%", "0.5%"],
        ["Manufacturing", "9.0%", "4.2%"],
        ["Technology and services", "8.6%", "4.8%"],
        ["Energy, resources and utilities", "6.2%", "5.7%"],
        ["Communication and media", "5.8%", "0.5%"],
      ],
      unit: "%",
      source: { doc: DOC, url: URL, slide: 9, pdfPage: 9 },
    },
  ],
  checkpoints: [
    {
      id: "extra-revenue",
      question: "How much more revenue did TCS report in Q2 FY27 than in Q2 FY26, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["five-quarter-pnl"],
      answer: 7389,
      tolerance: 40,
      workedAnswer: "731,880 − 657,990 = ₹73,890 million = ₹7,389 crore.",
    },
    {
      id: "real-growth-revenue",
      question:
        "If revenue had grown only at the constant currency rate over the year, how much extra revenue would that be, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["five-quarter-pnl", "growth-three-ways"],
      answer: 1842,
      tolerance: 30,
      workedAnswer: "2.8% × ₹65,799 crore = about ₹1,842 crore, only a quarter of the ₹7,389 crore reported.",
    },
  ],
  rootCause:
    "Most of the growth is the exchange rate. Revenue rose ₹7,389 crore in rupees, but at constant currency it grew only 2.8%, worth about ₹1,842 crore. So roughly three quarters of the increase came from a weaker rupee, not from more work. North America, almost half of revenue, grew just 1.5%, and consumer clients shrank. Profitability didn't benefit either: the operating margin fell from 25.2% to 24.0%. The board should plan hiring and spending on growth of about 3%, not 11%.",
  rootCauseLeakPhrases: [
    "most of the growth is the exchange rate",
    "came from a weaker rupee",
    "three quarters of the increase",
    "plan on growth of about 3%",
  ],
  idealStructure: [
    "Test the headline first: split growth into exchange rate effect and real growth.",
    "Real growth by market: size of each market × its growth.",
    "Real growth by client industry: which are growing, flat or shrinking.",
    "Quality of growth: does it reach the operating margin, and what should the board plan on?",
  ],
  rubric: [
    "Structure: separates currency from real growth before splitting by market and client industry.",
    "Hypothesis: suspects the exchange rate because TCS earns mostly abroad and reports in rupees, and asks for constant currency growth.",
    "Maths: ₹7,389 crore of extra revenue, of which only about ₹1,842 crore is real growth.",
    "Chart reading: sees North America (48.3% of revenue) growing 1.5% and the margin down from 25.2% to 24.0%.",
    "Synthesis: answer first (not really back), a planning number of about 3%, and actions for the slow markets and the margin.",
  ],
  modelAnswer:
    "No, double-digit growth isn't back. Revenue rose ₹7,389 crore over the year in rupees, but without exchange rate changes it grew 2.8%, or about ₹1,842 crore. The other three quarters came from a weaker rupee and could reverse. The weak spot is North America: 48.3% of revenue, growing only 1.5%. Consumer clients shrank 1.0%, while banking, the largest group at 32.8%, grew 3.9%. The weaker rupee should have helped profit, yet the operating margin fell from 25.2% to 24.0%, so costs need a closer look. I'd tell the board to plan on about 3% growth, link hiring to signed work and not to rupee revenue, and always show constant currency growth beside the headline. Then find out what is holding back North American and consumer clients, put more sales effort into energy, technology and manufacturing, where growth is above 4%, and explain the 1.2 point margin drop before approving new spending.",
};
