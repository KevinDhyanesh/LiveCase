import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "DGCA, Performance of domestic airlines, monthly traffic report for October 2026";
const URL =
  "https://public-prd-dgca.s3.ap-south-1.amazonaws.com/InventoryList/dataReports/aviationDataStatistics/airTransport/domestic/airTraffic/traffic%20Data%20Oct%2026.pdf";

// Market sizing: estimate first, then test against the regulator's count.
// Transcription: sources/air-travel-market-sizing.txt. Printed page = PDF page.
export const airTravelMarketSizing: CaseSeed = {
  id: "air-travel-market-sizing",
  title: "How many people fly within India in a month?",
  company: "India air travel market",
  caseType: "Market sizing",
  difficulty: "Easy",
  publishedOn: "2027-01-01",
  prompt:
    "A company wants to open snack shops at Indian airports. Before you see any data, estimate how many passengers flew on domestic flights in India in one month (October 2026). Build your estimate step by step, then test it against the official count.",
  timerMinutes: 20,
  exhibits: [
    {
      id: "total-passengers",
      title: "Passengers on domestic flights",
      unlockTopics: ["total passengers", "official number", "last year", "growth", "trend", "monthly traffic", "size of market"],
      columns: ["Period", "2025", "2026"],
      rows: [
        ["October", "140.28", "132.96"],
        ["January to October", "1,373.97", "1,356.48"],
      ],
      unit: "lakh passengers (1 crore = 100 lakh)",
      note: "A person who flies twice is counted twice.",
      source: { doc: DOC, url: URL, slide: 1, pdfPage: 1 },
    },
    {
      id: "by-airline",
      title: "Passengers by airline, October 2026",
      unlockTopics: ["airlines", "IndiGo", "Air India", "Akasa", "SpiceJet", "market share", "competition", "segments"],
      columns: ["Airline", "Passengers (lakh)"],
      rows: [
        ["IndiGo", "88.05"],
        ["Air India Group", "32.63"],
        ["Akasa Air", "8.93"],
        ["SpiceJet", "1.39"],
        ["Fly91", "0.75"],
        ["Star Air", "0.73"],
        ["Alliance Air", "0.45"],
        ["IndiaOne Air", "0.02"],
      ],
      unit: "lakh passengers",
      source: { doc: DOC, url: URL, slide: 3, pdfPage: 3 },
    },
    {
      id: "seats-filled",
      title: "Share of seats filled, large airlines",
      unlockTopics: ["load factor", "seats filled", "occupancy", "how full", "planes", "flights", "capacity", "supply side"],
      columns: ["Airline", "September 2026", "October 2026"],
      rows: [
        ["IndiGo", "81.1%", "79.9%"],
        ["Air India Group", "79.9%", "79.6%"],
        ["Akasa Air", "88.1%", "87.1%"],
        ["SpiceJet", "78.8%", "80.5%"],
      ],
      unit: "% of seats filled",
      source: { doc: DOC, url: URL, slide: 1, pdfPage: 1 },
    },
  ],
  checkpoints: [
    {
      id: "october-fall",
      question: "By what percentage did October passengers fall from 2025 to 2026?",
      unit: "%",
      exhibitIds: ["total-passengers"],
      answer: 5.22,
      tolerance: 0.15,
      workedAnswer: "(140.28 − 132.96) ÷ 140.28 = 7.32 ÷ 140.28 = 5.2% fewer passengers.",
    },
    {
      id: "indigo-share",
      question: "What share of October 2026 passengers flew with IndiGo?",
      unit: "%",
      exhibitIds: ["total-passengers", "by-airline"],
      answer: 66.2,
      tolerance: 0.4,
      workedAnswer: "88.05 ÷ 132.96 = 66.2%, about two in every three passengers.",
    },
  ],
  rootCause:
    "About 1.33 crore passengers flew within India in October 2026, or roughly 4.3 lakh a day. That is 5.2% fewer than a year earlier, so the market is large but not growing right now. IndiGo carries 66.2% of them, so which terminals IndiGo uses matters a lot for the shops. The common mistakes are counting people instead of trips, and assuming most Indians fly.",
  rootCauseLeakPhrases: ["about 1.33 crore", "4.3 lakh a day", "not growing right now", "which terminals IndiGo uses"],
  idealStructure: [
    "Define the count: passenger trips on domestic flights, in one month.",
    "From the demand side: population × share of people who fly × one-way trips each a year ÷ 12.",
    "Check from the supply side: flights a day × seats per plane × share of seats filled × 31 days.",
    "Compare the two numbers, then say what they mean for airport shops.",
  ],
  rubric: [
    "Structure: defines trips versus people, then builds a short chain of drivers with a number for each.",
    "Hypothesis: says that only a small share of Indians fly and that a few airlines carry most passengers.",
    "Maths: October passengers down about 5.2%, and IndiGo at about 66.2% of the total.",
    "Chart reading: converts lakh to crore correctly and notices that the market shrank from last year.",
    "Synthesis: gives the number first (about 1.33 crore a month), compares it with their own estimate, and says what it means for the snack shops.",
  ],
  modelAnswer:
    "About 1.33 crore passengers a month. My estimate from the demand side: 145 crore people, about 4% of whom fly in a year, is 5.8 crore flyers. At about 2.8 one-way trips each, that is about 16 crore trips a year, or 1.35 crore a month. From the supply side: about 3,000 flights a day × 180 seats × 80% full × 31 days gives about 1.34 crore. (The inputs in both are my assumptions, except that large airlines did fill about 80% of their seats.) The official count is 132.96 lakh, or 1.33 crore, so both methods land close. Two things matter for the snack shops. The market isn't growing right now: October was 5.2% below last year. And IndiGo carries 66.2% of passengers, so shops should go where IndiGo flies from. Next steps: find passenger numbers for each airport, then estimate how many buy a snack and how much they spend.",
};
