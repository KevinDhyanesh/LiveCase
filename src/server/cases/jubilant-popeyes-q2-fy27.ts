import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Jubilant FoodWorks, Letter to Shareholders Q2 FY27 (filed with NSE, 6 Nov 2026)";
const URL = "https://nsearchives.nseindia.in/corporate/JUBLFOOD_06112026152646_LettertoShareholders.pdf";

// Market entry: should JFL take Popeyes into many more cities? Every number is from the official letter.
// Transcription: sources/jubilant-popeyes-q2-fy27.txt. PDF page = printed page + 1.
export const jubilantPopeyesQ2Fy27: CaseSeed = {
  id: "jubilant-popeyes-q2-fy27",
  title: "Popeyes India: time to enter many more cities?",
  company: "Jubilant FoodWorks (Popeyes India)",
  caseType: "Market entry",
  difficulty: "Hard",
  publishedOn: "2026-12-22",
  prompt:
    "Jubilant FoodWorks runs Domino's and Popeyes in India. Domino's is in 587 cities; Popeyes, the fried chicken chain, has 99 stores. The board asks: should we take Popeyes into many more cities next year, the way Domino's entered 47 new cities this quarter, or keep it focused?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "popeyes-kpis",
      title: "Popeyes India by quarter",
      unlockTopics: ["Popeyes", "revenue", "stores", "Popeyes growth", "Popeyes performance", "store count", "like-for-like", "LFL"],
      columns: ["Metric", "Q2 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Revenue (₹ million)", "342", "703", "759"],
        ["Stores", "68", "88", "99"],
      ],
      unit: "as stated",
      note: "Revenue grew 121.9% year on year, with like-for-like growth of 53% and 11 new stores in the quarter.",
      source: { doc: DOC, url: URL, slide: 5, pdfPage: 6 },
    },
    {
      id: "dominos-benchmark",
      title: "Domino's India by quarter (the group's benchmark)",
      unlockTopics: ["Domino's", "benchmark", "comparison", "mature brand", "revenue per store", "cities", "unit economics", "average daily sales"],
      columns: ["Metric", "Q2 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Revenue (₹ million)", "16,416", "17,646", "17,922"],
        ["Stores", "2,321", "2,513", "2,601"],
        ["Average daily sales per store (₹ '000)", "78.2", "82.2", "81.4"],
      ],
      unit: "as stated",
      note: "Domino's India is in 587 cities and entered 47 new cities in the quarter.",
      source: { doc: DOC, url: URL, slide: 5, pdfPage: 6 },
    },
    {
      id: "store-network",
      title: "India store network, Q2 FY27",
      unlockTopics: ["store network", "openings", "new stores", "expansion pace", "brands", "Hong's Kitchen", "capacity to open"],
      columns: ["Brand", "End of Q1 FY27", "Net additions in Q2", "End of Q2 FY27"],
      rows: [
        ["Domino's India", "2,513", "88", "2,601"],
        ["Popeyes", "88", "11", "99"],
        ["Hong's Kitchen", "28", "–", "28"],
        ["All India stores", "2,629", "99", "2,728"],
      ],
      unit: "stores",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 5 },
    },
    {
      id: "lfl-trend",
      title: "Like-for-like growth: Popeyes vs Domino's",
      unlockTopics: ["same-store growth", "like-for-like trend", "existing stores", "consistency", "momentum", "is the demand real"],
      columns: ["Brand", "Like-for-like growth"],
      rows: [
        ["Popeyes", "40–50% for the fourth consecutive quarter"],
        ["Domino's India, Q4 FY26", "0.2%"],
        ["Domino's India, Q1 FY27", "2.5%"],
        ["Domino's India, Q2 FY27", "4.1%"],
      ],
      unit: "year on year",
      source: { doc: DOC, url: URL, slide: 2, pdfPage: 3 },
    },
  ],
  checkpoints: [
    {
      id: "popeyes-revenue-per-store",
      question: "What was Popeyes' revenue per store in Q2 FY27, in ₹ crore (revenue ÷ stores at quarter end)?",
      unit: "cr",
      exhibitIds: ["popeyes-kpis"],
      answer: 0.77,
      tolerance: 0.02,
      workedAnswer: "₹759 million = ₹75.9 crore; ÷ 99 stores = about ₹0.77 crore per store in the quarter.",
    },
    {
      id: "dominos-revenue-per-store",
      question: "And Domino's India's revenue per store in Q2 FY27, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["dominos-benchmark"],
      answer: 0.69,
      tolerance: 0.02,
      workedAnswer: "₹17,922 million = ₹1,792.2 crore; ÷ 2,601 stores = about ₹0.69 crore per store.",
    },
  ],
  rootCause:
    "Popeyes already sells more per store than Domino's (about ₹0.77 crore against ₹0.69 crore a quarter) while existing stores grow 40–50% like-for-like for a fourth straight quarter, so demand looks real, not just novelty. That argues for faster entry into new cities. But the base is only 99 stores, the letter gives no Popeyes profit or store-level margin, and fried chicken needs a different kitchen and supply chain than pizza, so expansion should be staged: enter clusters of cities that already have Domino's (shared delivery, real estate and supply know-how), set a payback test per store, and speed up only while new-city stores hit it.",
  rootCauseLeakPhrases: [
    "sells more per store than Domino's",
    "demand looks real, not just novelty",
    "expansion should be staged",
    "set a payback test per store",
  ],
  idealStructure: [
    "Is the market attractive? Demand signals: like-for-like growth, revenue per store, store growth.",
    "Can JFL win? Assets it can reuse from Domino's (cities, delivery, real estate, supply chain) and what is different for chicken.",
    "Economics of entry: revenue per store against the benchmark, the cost and payback of a new store (missing data to ask for).",
    "How to enter: pace, which cities first, format, and the conditions to speed up or stop.",
  ],
  rubric: [
    "Structure: covers market attractiveness, ability to win, entry economics and how to enter; not a generic checklist.",
    "Hypothesis: asks whether Popeyes' growth is real demand or new-store novelty, and tests it with like-for-like and per-store numbers.",
    "Maths: revenue per store about ₹0.77 crore for Popeyes against about ₹0.69 crore for Domino's.",
    "Chart reading: uses the 40–50% like-for-like run, 99 stores (up from 68) and Domino's 47 new cities as the expansion benchmark.",
    "Synthesis: a clear go or no-go first, with conditions (payback per store, city clusters), the missing profit data named, and next steps.",
  ],
  modelAnswer:
    "Go, but in stages. Popeyes' stores already take in more than Domino's: about ₹0.77 crore per store in the quarter against ₹0.69 crore, and existing Popeyes stores have grown 40–50% like-for-like for four quarters in a row, so the demand isn't just launch buzz. Revenue more than doubled (+121.9%) on 31 more stores in a year. JFL also has a rare advantage: Domino's is already in 587 cities and entered 47 more this quarter, so it knows how to find sites, run delivery and supply new towns. What I don't know yet is whether Popeyes makes money per store; the letter gives no Popeyes margin, so I'd get store-level EBITDA and payback before committing. Plan: enter the next cities in clusters where Domino's already operates, open a few stores per city, and only accelerate while new-city stores reach the payback target; pull back if like-for-like growth fades as the novelty wears off.",
};
