import "server-only";
import type { CaseSeed } from "./schema";

const DOC =
  "InterGlobe Aviation (IndiGo), Investor Presentation, quarter ended 30 Sep 2026 (filed with NSE, 29 Oct 2026)";
const URL =
  "https://nsearchives.nseindia.in/corporate/Indigo1_29102026160610_Investor_Presentation_29102026.pdf";

// Every number below was read from the official investor presentation (consolidated, ₹ million).
// Transcription: sources/indigo-q2-fy27.txt. PDF page = slide + 1.
export const indigoQ2Fy27: CaseSeed = {
  id: "indigo-q2-fy27",
  title: "IndiGo: record revenue, still a loss",
  company: "InterGlobe Aviation (IndiGo)",
  caseType: "Profitability",
  difficulty: "Hard",
  publishedOn: "2026-12-20",
  prompt:
    "IndiGo grew revenue from operations 25.9% year on year in Q2 FY27 (July to September 2026), yet it still reported a net loss for the quarter. The CEO asks you: why is a fast-growing airline still losing money, and what should it do about it?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "financial-summary",
      title: "Financial summary, Q2 FY26 vs Q2 FY27",
      unlockTopics: ["profit", "loss", "PAT", "EBITDAR", "costs", "total expenses", "financials", "P&L", "forex"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Total income", "195,995", "243,119"],
        ["Total expenses", "220,812", "261,884"],
        ["EBITDAR", "11,143", "24,599"],
        ["EBITDAR (ex-forex)", "38,003", "36,153"],
        ["PAT", "(25,821)", "(18,791)"],
        ["PAT (ex-forex)", "1,039", "(7,237)"],
        ["CASK (₹)", "5.16", "6.22"],
        ["CASK ex fuel (₹)", "3.71", "3.77"],
      ],
      unit: "₹ million unless stated; brackets are negatives",
      note: "Ex-forex figures exclude foreign exchange losses and hedging gains.",
      source: { doc: DOC, url: URL, slide: 6, pdfPage: 7 },
    },
    {
      id: "cost-breakup",
      title: "Cost breakup, Q2 FY26 vs Q2 FY27",
      unlockTopics: ["cost breakdown", "fuel", "ATF", "employee costs", "maintenance", "airport fees", "cost per seat", "CASK", "cost structure"],
      columns: ["Cost line", "Q2 FY26", "Q2 FY27", "Change"],
      rows: [
        ["Aircraft fuel", "59,618", "99,668", "+67.2%"],
        ["Rentals, repair and maintenance", "32,630", "35,809", "+9.7%"],
        ["Depreciation and amortisation", "26,405", "30,742", "+16.4%"],
        ["Employee costs", "20,448", "22,737", "+11.2%"],
        ["Airport fees and charges", "15,155", "16,582", "+9.4%"],
        ["Finance costs", "14,649", "16,578", "+13.2%"],
        ["Aircraft and engine rentals", "3,200", "4,264", "+33.3%"],
        ["Consumption of stock in trade", "1,127", "1,470", "+30.4%"],
        ["Other expenses", "18,659", "20,702", "+10.9%"],
        ["Foreign exchange loss", "28,921", "13,332", "53.9% lower"],
        ["Total expenses", "220,812", "261,884", "+18.6%"],
      ],
      unit: "₹ million",
      source: { doc: DOC, url: URL, slide: 9, pdfPage: 10 },
    },
    {
      id: "traffic-and-pricing",
      title: "Revenue, capacity and pricing",
      unlockTopics: ["revenue", "capacity", "ASK", "passengers", "RPK", "load factor", "yield", "fares", "pricing", "demand", "RASK"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27", "Change"],
      rows: [
        ["Revenue from operations (₹ million)", "185,553", "233,638", "25.9%"],
        ["Capacity, ASK (billion)", "41.2", "40.8", "(1.0%)"],
        ["Traffic, RPK (billion)", "34.0", "32.8", "(3.7%)"],
        ["Load factor", "82.5%", "80.3%", "(2.2 pts)"],
        ["Yield (₹ per RPK)", "4.69", "6.30", "34.3%"],
        ["RASK (₹)", "4.55", "5.76", "26.4%"],
      ],
      unit: "as stated",
      source: { doc: DOC, url: URL, slide: 7, pdfPage: 8 },
    },
  ],
  checkpoints: [
    {
      id: "fuel-share",
      question:
        "Using the cost breakup, what share of IndiGo's total expenses was aircraft fuel in Q2 FY27? Give it as a percentage.",
      unit: "%",
      exhibitIds: ["cost-breakup"],
      answer: 38.1,
      tolerance: 0.3,
      workedAnswer:
        "99,668 / 261,884 = 38.1% of total expenses in Q2 FY27, up from 59,618 / 220,812 = 27.0% a year earlier.",
    },
    {
      id: "fuel-increase",
      question:
        "By how much did IndiGo's aircraft fuel bill rise year on year, in ₹ crore? (₹10 million = ₹1 crore.)",
      unit: "cr",
      exhibitIds: ["cost-breakup"],
      answer: 4005,
      tolerance: 10,
      workedAnswer:
        "99,668 − 59,618 = ₹40,050 million = ₹4,005 crore more spent on fuel, on 1% less capacity.",
    },
  ],
  rootCause:
    "Mostly fuel: the aircraft fuel bill rose 67.2% (₹4,005 crore more) while capacity fell 1%, so fuel went from 27% to 38% of total costs. IndiGo pushed fares up hard (yield +34.3%), lifting revenue from operations by about ₹4,809 crore, but that gain was more than absorbed by the higher fuel bill plus about ₹1,661 crore of growth in other costs (non-fuel, non-forex costs +12.6%), and higher fares cost passengers (load factor down 2.2 points). The headline loss narrowed only because the forex loss halved; excluding forex, IndiGo swung from a small profit to a loss.",
  rootCauseLeakPhrases: [
    "fuel bill rose",
    "more than absorbed by the higher fuel",
    "excluding forex, indigo swung",
    "forex loss halved",
  ],
  idealStructure: [
    "Profit = revenue − costs; revenue is up 26%, so ask what grew faster on the cost side.",
    "Split costs into fuel, other operating costs (per ASK) and forex/finance.",
    "Revenue = capacity (ASK) × load factor × yield: check which driver moved.",
    "Separate one-offs (forex) from the underlying business.",
  ],
  rubric: [
    "Structure: revenue drivers (ASK, load factor, yield) vs cost buckets (fuel, non-fuel CASK, forex); not a generic framework.",
    "Hypothesis: suspects input costs (fuel) early because revenue is growing, and tests it.",
    "Maths: fuel share 38.1% of costs and ₹4,005 crore higher fuel bill.",
    "Chart reading: spots CASK ex fuel nearly flat per seat-km (though non-fuel costs rose 12.6% in total), yield +34% with load factor down, and the forex effect on the headline loss.",
    "Synthesis: answer first (fuel, partly passed on through fares), then actions on fuel, pricing and capacity.",
  ],
  modelAnswer:
    "IndiGo is losing money because fuel costs exploded: the fuel bill rose 67% (about ₹4,005 crore) on slightly less capacity, taking fuel to 38% of costs from 27%. Fares rose sharply (yield +34%), adding about ₹4,809 crore of revenue, but higher fuel plus about ₹1,661 crore of growth in other costs (+12.6%) used up more than all of it, and higher fares lost some passengers (load factor −2.2 points). The headline loss looks better only because forex losses fell; excluding forex, the business went from a small profit to a ₹724 crore loss. Next steps: extend fuel hedging and fuel-efficient fleet use, keep fares rising only where demand holds (protect load factor), trim low-yield capacity, and reduce dollar exposure behind the forex swings.",
};
