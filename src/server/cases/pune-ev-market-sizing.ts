import "server-only";
import type { CaseSeed } from "./schema";

const FY26 = {
  kind: "web" as const,
  doc: "The Free Press Journal, \"Pune's EV Adoption Accelerates; Numbers Triple In FY 2025-26\" (6 Apr 2026), quoting Pune RTO data",
  url: "https://www.freepressjournal.in/pune/punes-ev-adoption-accelerates-numbers-triple-in-fy-2025-26",
  slide: 1,
  pdfPage: 1,
};
const FY25 = {
  kind: "web" as const,
  doc: "The Free Press Journal, \"Pune's Vehicle Count Crosses 39 Lakh\" (3 Apr 2025), quoting Pune RTO data",
  url: "https://www.freepressjournal.in/pune/punes-vehicle-count-crosses-39-lakh-worsening-traffic-electric-vehicle-sales-decline",
  slide: 2,
  pdfPage: 2,
};

// Market sizing: the candidate estimates first, then tests the estimate against Pune RTO registration data.
// Transcription: sources/pune-ev-market-sizing.txt ([page 1] and [page 2] are the two articles).
export const puneEvMarketSizing: CaseSeed = {
  id: "pune-ev-market-sizing",
  title: "How many EVs are sold in Pune a year?",
  company: "Pune EV market",
  caseType: "Market sizing",
  difficulty: "Medium",
  publishedOn: "2026-12-22",
  prompt:
    "An EV charging company is deciding whether to launch in Pune. Before you see any data, estimate how many new electric vehicles are sold in Pune in a year (FY 2025-26). Build your estimate, then test it against the RTO's registration numbers.",
  timerMinutes: 20,
  exhibits: [
    {
      id: "all-registrations",
      title: "New vehicles registered at Pune RTO, by type",
      unlockTopics: ["new vehicles", "registrations", "total sales", "motorcycles", "two-wheelers", "cars", "vehicle types", "RTO data"],
      columns: ["Vehicle type", "FY 2024-25", "FY 2025-26"],
      rows: [
        ["Motorcycles (two-wheelers)", "1,93,293", "2,23,140"],
        ["Motor cars", "70,680", "77,452"],
        ["Goods vehicles", "12,436", "13,635"],
        ["Auto-rickshaws", "11,988", "11,431"],
        ["Tourist taxis", "8,689", "9,855"],
        ["Tractors", "2,334", "3,807"],
        ["Buses", "1,430", "1,723"],
        ["All new vehicles", "3,04,610", "3,45,455"],
      ],
      unit: "vehicles registered (April to March)",
      note: "Total registrations rose by 40,845 vehicles.",
      source: FY26,
    },
    {
      id: "ev-registrations",
      title: "Electric vehicles registered at Pune RTO, by type",
      unlockTopics: ["electric", "EV", "EV sales", "EV share", "electric two-wheelers", "electric cars", "EV mix", "adoption"],
      columns: ["EV type", "FY 2024-25", "FY 2025-26"],
      rows: [
        ["Electric two-wheelers", "10,765", "29,388"],
        ["Electric cars", "1,248", "7,411"],
        ["Electric goods vehicles", "130", "396"],
        ["Electric tourist taxis", "106", "318"],
        ["Electric three-wheelers", "468", "250"],
        ["All EVs", "12,737", "37,808"],
      ],
      unit: "EVs registered (April to March)",
      note: "The report calls the two-wheeler line electric motorcycles; the types listed add up to slightly less than the total.",
      source: FY26,
    },
    {
      id: "history-and-fleet",
      title: "Earlier years and the vehicles already on Pune's roads",
      unlockTopics: ["history", "previous year", "FY24", "trend", "installed base", "vehicles on the road", "fleet", "existing vehicles", "sanity check"],
      columns: ["Item", "Value"],
      rows: [
        ["New vehicles registered, FY 2023-24", "2.95 lakh"],
        ["EVs registered, FY 2023-24", "32,000"],
        ["New vehicles registered, FY 2024-25 (early count)", "3.07 lakh"],
        ["EVs registered, FY 2024-25 (early count)", "13,689"],
        ["All vehicles registered in Pune (fleet)", "over 39 lakh"],
      ],
      unit: "as reported",
      note: "These are early counts published days after the year ended; the final RTO figures for FY 2024-25 are in the other exhibits.",
      source: FY25,
    },
  ],
  checkpoints: [
    {
      id: "ev-share-fy26",
      question: "What share of all new vehicles registered in Pune in FY 2025-26 were electric?",
      unit: "%",
      exhibitIds: ["all-registrations", "ev-registrations"],
      answer: 10.9,
      tolerance: 0.3,
      workedAnswer: "37,808 ÷ 3,45,455 = 10.9% of new vehicles were electric.",
    },
    {
      id: "e2w-share-fy26",
      question: "What share of new two-wheelers registered in FY 2025-26 were electric?",
      unit: "%",
      exhibitIds: ["all-registrations", "ev-registrations"],
      answer: 13.2,
      tolerance: 0.3,
      workedAnswer: "29,388 ÷ 2,23,140 = 13.2% of new two-wheelers were electric.",
    },
  ],
  rootCause:
    "About 38,000 new EVs were registered in Pune in FY 2025-26, roughly 11% of the 3.45 lakh new vehicles. Close to four in five are two-wheelers; electric cars are under a fifth. The number is volatile: about 32,000 in FY 2023-24, down to under 13,000 in FY 2024-25, then nearly triple. So a good estimate segments by vehicle type, anchors on total new vehicles, applies a separate EV share to two-wheelers and cars, and warns that a single year can swing by a factor of two to three. For a charging company the useful number is cars and fleet vehicles, not the headline.",
  rootCauseLeakPhrases: [
    "about 38,000 new EVs",
    "roughly 11% of the",
    "four in five are two-wheelers",
    "nearly triple",
  ],
  idealStructure: [
    "Define the market: new EVs sold (registered) in Pune RTO's area in FY 2025-26, all vehicle types.",
    "Anchor: total new vehicles a year (population × vehicles bought per head, or known registrations).",
    "Segment by vehicle type: two-wheelers, cars, three-wheelers and commercial, each with its own EV share.",
    "Sanity check against the installed base and year-to-year swings; say what a charging company needs (cars, fleets).",
  ],
  rubric: [
    "Structure: defines exactly what is counted, then a segmented tree (two-wheelers, cars, commercial) with an assumption for each.",
    "Hypothesis: expects two-wheelers to dominate EV volume and EV share to differ by segment.",
    "Maths: EV share of new vehicles about 10.9%, and of new two-wheelers about 13.2%.",
    "Chart reading: spots the swing (about 32,000 to under 13,000 to 37,808) and that electric cars are 7,411.",
    "Synthesis: gives a number first (about 38,000 a year, two-wheeler heavy), explains the gap to their own estimate, and says what it means for a charging business.",
  ],
  modelAnswer:
    "About 38,000 new EVs a year. Pune's RTO registered 3,45,455 new vehicles in FY 2025-26, and 37,808 of them were electric, about 10.9%. Two-wheelers dominate: 29,388 electric two-wheelers, 13.2% of all new two-wheelers, against 7,411 electric cars, under 10% of new cars. A top-down estimate works if it segments: roughly 2.2 lakh two-wheelers at about 13% electric, 77,000 cars at about 10%, plus a small commercial tail. Be careful with one year's number: EV registrations were about 32,000 in FY 2023-24, fell under 13,000 the next year, then nearly tripled, so subsidies and policy move this market a lot. For a charging company, the number that matters is the roughly 7,400 new electric cars and the electric taxis and goods vehicles, plus the growing base on the road, not the two-wheeler-heavy headline.",
};
