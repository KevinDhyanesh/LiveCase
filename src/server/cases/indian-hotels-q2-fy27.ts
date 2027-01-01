import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Indian Hotels (IHCL), Q2 FY27 Investor Presentation (filed with NSE, 21 Oct 2026)";
const URL = "https://nsearchives.nseindia.com/corporate/bakhtawar_irani_tajhotels_com_21102026174630_InvestorPresentation.pdf";

// Standalone company (IHCL's own hotels), not the consolidated group.
// Transcription: sources/indian-hotels-q2-fy27.txt. PDF page = printed slide + 1.
export const indianHotelsQ2Fy27: CaseSeed = {
  id: "indian-hotels-q2-fy27",
  title: "Taj hotels: fuller rooms or higher prices?",
  company: "Indian Hotels (Taj)",
  caseType: "Growth",
  difficulty: "Easy",
  publishedOn: "2027-01-01",
  prompt:
    "Indian Hotels runs the Taj hotels. In Q2 FY27, its own full-service hotels earned 28% more per available room than a year earlier. The CEO asks: did that come mainly from fuller rooms or from higher room prices, and how should we grow from here?",
  timerMinutes: 20,
  exhibits: [
    {
      id: "rooms",
      title: "Revenue per available room and occupancy",
      unlockTopics: ["occupancy", "RevPAR", "revenue per room", "room rate", "rooms filled", "price", "demand"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Revenue per available room, per night (₹)", "10,850", "13,860"],
        ["Occupancy (share of rooms filled)", "75%", "82%"],
      ],
      unit: "as stated",
      source: { doc: DOC, url: URL, slide: 5, pdfPage: 6 },
    },
    {
      id: "revenue-streams",
      title: "Where the revenue comes from, Q2 FY27",
      unlockTopics: ["revenue", "revenue mix", "food", "F&B", "banquets", "management fees", "streams", "segments"],
      columns: ["Stream", "Revenue (₹ crore)", "Growth"],
      rows: [
        ["Rooms", "578", "27%"],
        ["Food and beverage", "441", "20%"],
        ["Other operating income", "180", "49%"],
        ["Management fees", "137", "16%"],
        ["Total", "1,336", "26%"],
      ],
      unit: "₹ crore; growth year on year",
      source: { doc: DOC, url: URL, slide: 7, pdfPage: 8 },
    },
    {
      id: "profit",
      title: "Operating profit",
      unlockTopics: ["profit", "EBITDA", "margin", "costs", "profitability", "expenses"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Revenue from operations (₹ crore)", "1,060", "1,336"],
        ["Operating EBITDA (₹ crore)", "370", "520"],
        ["Operating EBITDA margin", "34.9%", "38.9%"],
      ],
      unit: "as stated",
      source: { doc: DOC, url: URL, slide: 39, pdfPage: 40 },
    },
    {
      id: "supply",
      title: "Hotel rooms in India and expected growth in supply",
      unlockTopics: ["supply", "new hotels", "competition", "market", "cities", "expansion", "new rooms", "risk"],
      columns: ["Cities", "Rooms today", "Expected growth a year, to 2030-31"],
      rows: [
        ["Tier 1", "91k", "5.2%"],
        ["Tier 2 and 3", "118k", "12.0%"],
      ],
      unit: "k = thousand rooms; industry estimate by Hotelivate",
      source: { doc: DOC, url: URL, slide: 12, pdfPage: 13 },
    },
  ],
  checkpoints: [
    {
      id: "occupancy-growth",
      question: "Occupancy went from 75% to 82%. By what percentage did the number of filled rooms grow, if the number of rooms stayed the same?",
      unit: "%",
      exhibitIds: ["rooms"],
      answer: 9.33,
      tolerance: 0.2,
      workedAnswer: "82 ÷ 75 = 1.093, so 9.3% more rooms were filled. (7 is the change in percentage points, not the growth.)",
    },
    {
      id: "room-price-growth",
      question: "Work out the average price of a filled room in each year (revenue per available room ÷ occupancy). By what percentage did it rise?",
      unit: "%",
      exhibitIds: ["rooms"],
      answer: 16.8,
      tolerance: 0.5,
      workedAnswer: "10,850 ÷ 0.75 = ₹14,467 and 13,860 ÷ 0.82 = ₹16,902. 16,902 ÷ 14,467 = 1.168, so the price rose 16.8%.",
    },
  ],
  rootCause:
    "Mainly higher room prices. The average price of a filled room rose about 16.8% (about ₹14,500 to ₹16,900), while filled rooms grew about 9.3%, so price did close to two-thirds of the work. Price growth is the better kind: it adds little cost, which fits operating margin rising from 34.9% to 38.9%. Occupancy is already 82%, so there is limited room left to fill. Growth from here has to come from price in big cities, where new supply is slow (5.2% a year), and from adding hotels.",
  rootCauseLeakPhrases: ["mainly higher room prices", "price did close to two-thirds", "limited room left to fill", "price growth is the better kind"],
  idealStructure: [
    "Split revenue per available room into occupancy × average price of a filled room.",
    "Compare how much each part grew, and which one matters more for profit.",
    "Look at the other revenue: food, fees and other income.",
    "What is left: how much more can occupancy rise, can prices hold given new supply, and where to add hotels.",
  ],
  rubric: [
    "Structure: splits revenue per available room into occupancy and room price before asking for data.",
    "Hypothesis: says which of the two probably drove growth and tests it.",
    "Maths: filled rooms up about 9.3% and average room price up about 16.8%.",
    "Chart reading: doesn't mistake 7 percentage points of occupancy for 7% growth, and links price to the higher margin.",
    "Synthesis: answers first (mainly price), then gives a growth plan that fits 82% occupancy and slow supply in big cities.",
  ],
  modelAnswer:
    "Mainly from higher prices. Revenue per available room is occupancy times the price of a filled room. Filled rooms grew about 9.3% (75% to 82% occupancy), while the average price rose about 16.8%, from roughly ₹14,500 to ₹16,900 a night. That helps profit, because a higher price adds little cost: operating margin rose from 34.9% to 38.9%. From here, occupancy can't do much more, since 82% of rooms are already full. Recommendation: protect and raise prices in the big cities, where room supply is expected to grow only 5.2% a year, and grow elsewhere by managing hotels for other owners, which needs little of our own money. Risk: in smaller cities supply may grow 12% a year, which could hold prices down. Next step: check room prices and occupancy city by city before setting next year's rates.",
};
