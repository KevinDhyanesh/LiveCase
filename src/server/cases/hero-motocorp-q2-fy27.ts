import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Hero MotoCorp, Q2 & H1 FY27 Financial Results Presentation (filed with NSE, 28 Oct 2026)";
const URL = "https://nsearchives.nseindia.in/corporate/HEROMOTO_28102026200642_Stxintimationpresentation28102026.pdf";

// Every number below was read from the official results presentation (standalone).
// Transcription: sources/hero-motocorp-q2-fy27.txt. PDF page = slide + 1.
export const heroMotocorpQ2Fy27: CaseSeed = {
  id: "hero-motocorp-q2-fy27",
  title: "Hero MotoCorp: where does the next leg of growth come from?",
  company: "Hero MotoCorp",
  caseType: "Market strategy",
  difficulty: "Easy",
  publishedOn: "2026-12-20",
  prompt:
    "Hero MotoCorp, India's biggest two-wheeler maker, grew revenue 21% year on year in Q2 FY27. The CEO asks: where should Hero look for the next leg of growth over the next three years, and what does that mean for margins?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "financials",
      title: "Q2 FY27 financial performance (standalone)",
      unlockTopics: ["revenue", "profit", "EBITDA", "margin", "financials", "P&L", "commodity", "costs"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27", "Growth"],
      rows: [
        ["Revenue from operations (₹ crore)", "12,126", "14,687", "21%"],
        ["EBITDA (₹ crore)", "1,823", "1,968", "8%"],
        ["Profit after tax (₹ crore)", "1,393", "1,456", "5%"],
      ],
      unit: "₹ crore",
      note: "Revenue growth driven by volume growth of 10%, mix improvement and pricing action. Q2 EBITDA margin 13.4%, hit by commodity headwinds, partly offset by cost savings and operating leverage.",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 5 },
    },
    {
      id: "market-shares",
      title: "Hero's market share by segment, H1 FY27",
      unlockTopics: ["market share", "segments", "competition", "premium", "scooters", "EV", "125cc", "100cc", "exports", "position"],
      columns: ["Segment", "Hero's share"],
      rows: [
        ["100cc motorcycles", "85.0%"],
        ["Deluxe 125cc motorcycles", "17.7%"],
        ["Premium motorcycles", "1.9%"],
        ["Scooters", "7.1%"],
        ["Electric two-wheelers", "11.0%"],
        ["Exports", "6.0%"],
        ["Parts revenue, H1 FY27", "₹3,630 crore"],
      ],
      unit: "share of segment (SIAM dispatches; EV share from VAHAN registrations)",
      source: { doc: DOC, url: URL, slide: 5, pdfPage: 6 },
    },
    {
      id: "dispatches",
      title: "Units dispatched by category",
      unlockTopics: ["volume", "units", "dispatches", "sales volume", "motorcycles", "scooters", "category growth"],
      columns: ["Category", "Q2 FY26", "Q2 FY27", "YoY"],
      rows: [
        ["Motorcycles", "1,528", "1,628", "6.5%"],
        ["Scooters (ICE + EV)", "162", "240", "47.3%"],
        ["Total", "1,691", "1,868", "10.5%"],
      ],
      unit: "thousand units",
      source: { doc: DOC, url: URL, slide: 6, pdfPage: 7 },
    },
    {
      id: "mix-trend",
      title: "Category mix and value vs volume growth",
      unlockTopics: ["mix", "trend", "portfolio", "price", "pricing", "value growth", "history"],
      columns: ["Quarter", "Motorcycle", "ICE scooter", "EV scooter", "Volume growth", "Revenue growth"],
      rows: [
        ["Q2 FY25", "93%", "6%", "1%", "7%", "11%"],
        ["Q2 FY26", "90%", "8%", "2%", "11%", "16%"],
        ["Q2 FY27", "87%", "9%", "4%", "10%", "21%"],
      ],
      unit: "% of units dispatched; growth year on year",
      source: { doc: DOC, url: URL, slide: 7, pdfPage: 8 },
    },
  ],
  checkpoints: [
    {
      id: "scooter-share-of-units",
      question: "What share of Hero's Q2 FY27 dispatches were scooters? Give a percentage to one decimal place.",
      unit: "%",
      exhibitIds: ["dispatches"],
      answer: 12.85,
      tolerance: 0.12,
      workedAnswer: "240 / 1,868 = 12.8% of units, up from 162 / 1,691 = 9.6% a year earlier.",
    },
    {
      id: "scooter-share-of-growth",
      question:
        "Hero dispatched about 177 thousand more units than a year ago. What share of that increase came from scooters? Give a percentage.",
      unit: "%",
      exhibitIds: ["dispatches"],
      answer: 44.1,
      tolerance: 0.5,
      workedAnswer: "(240 − 162) / (1,868 − 1,691) = 78 / 177 = 44%: scooters are about 13% of units but delivered 44% of the volume growth.",
    },
  ],
  rootCause:
    "Hero's core is maxed out: it already holds 85% of 100cc motorcycles, and motorcycle volumes grew only 6.5%. The growth engine is scooters and EVs: scooters grew 47% and delivered about 44% of the extra units while being only 13% of volume, and Hero still has small shares there (scooters 7.1%, EV 11.0%). Premium motorcycles (1.9% share) are the other big white space but a harder, longer fight. Mix and pricing are lifting revenue faster than volume, but EBITDA grew only 8% (margin 13.4%) on commodity costs, so the push into new segments has to be done with margin discipline.",
  rootCauseLeakPhrases: [
    "core is maxed out",
    "growth engine is scooters",
    "44% of the extra units",
    "white space",
  ],
  idealStructure: [
    "Where Hero plays: share and growth of each segment (100cc, 125cc, premium, scooters, EV, exports, parts).",
    "Where growth is coming from now: volume by category and share of incremental units.",
    "Attractiveness vs ability to win: segment growth, Hero's current share, capabilities and margins.",
    "Financial implications: mix, pricing and commodity effects on EBITDA margin.",
  ],
  rubric: [
    "Structure: a segment map of market share x growth x margin; not a memorised framework.",
    "Hypothesis: suspects scooters/EV are the next leg since the core is saturated, and tests it.",
    "Maths: scooters about 12.8% of units and about 44% of the volume increase.",
    "Chart reading: spots 85% share in 100cc vs 1.9% premium and 7.1% scooters, and EBITDA growing far slower than revenue.",
    "Synthesis: answer first (scooters and EV next, premium as a longer bet), with margin safeguards and next steps.",
  ],
  modelAnswer:
    "Hero's next leg of growth has to come from outside its core. It already has 85% of 100cc motorcycles, and motorcycle volumes grew only 6.5%. Scooters and EVs are where growth is happening: scooter dispatches grew 47% and supplied about 44% of the extra units despite being only 13% of volume, and Hero's shares there are still small (7.1% of scooters, 11% of EVs), so there is a lot of room. Premium motorcycles (1.9% share) are a second, longer-term bet that needs brand and product investment. But EBITDA grew only 8% against 21% revenue growth because of commodity costs, so growth must come with margin discipline. Recommendation: put the most investment into scooters and electric scooters (range, dealers, financing), build premium selectively through partnerships, keep pricing and cost savings ahead of commodity inflation, and keep growing the parts business (₹3,630 crore of revenue in H1) alongside.",
};
