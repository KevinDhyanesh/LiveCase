import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Trent Limited, Investor Presentation, Performance Highlights Q2 FY27 (filed with NSE, 29 Oct 2026)";
const URL = "https://nsearchives.nseindia.in/corporate/TRENT_29102026161637_InvestorPresentationQ2FY27.pdf";

// Every number below was read from the official investor presentation (standalone, ₹ crore).
// Transcription: sources/trent-q2-fy27.txt. PDF page = slide + 1.
export const trentQ2Fy27: CaseSeed = {
  id: "trent-q2-fy27",
  title: "Trent (Westside, Zudio): is the growth healthy?",
  company: "Trent",
  caseType: "Growth",
  difficulty: "Hard",
  publishedOn: "2026-12-20",
  prompt:
    "Trent, the Tata group retailer behind Westside and Zudio, grew standalone revenue 23% to ₹5,788 crore in Q2 FY27, but its profit after tax grew only 9%. A board member worries that growth is getting more expensive. Is Trent's growth healthy, and where is it coming from?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "five-year-trend",
      title: "Q2 results over the last five years (standalone)",
      unlockTopics: ["trend", "history", "profit", "margins", "EBIT", "PAT", "operating profit", "revenue growth"],
      columns: ["Metric", "Q2 FY23", "Q2 FY24", "Q2 FY25", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Revenue from operations", "1,814", "2,891", "4,036", "4,724", "5,788"],
        ["Operating EBIT", "133", "283", "454", "497", "669"],
        ["Operating EBIT margin", "7%", "10%", "11%", "11%", "12%"],
        ["PAT", "186", "290", "423", "451", "490"],
        ["PAT margin", "10%", "10%", "10%", "10%", "8%"],
      ],
      unit: "₹ crore; margins as % of revenue (rounded)",
      note: "Operating EBIT excludes lease-related Ind AS impact, exceptional items and other non-operating income.",
      source: { doc: DOC, url: URL, slide: 6, pdfPage: 7 },
    },
    {
      id: "store-network",
      title: "Store network, 30 September 2026",
      unlockTopics: ["stores", "store openings", "expansion", "footprint", "new stores", "cities", "Zudio", "Westside", "tier 2"],
      columns: ["Item", "Value"],
      rows: [
        ["Westside stores", "311"],
        ["Zudio stores (incl. 7 in the UAE)", "999"],
        ["Other lifestyle concept stores", "32"],
        ["Cities", "339"],
        ["Retail footprint (million sq ft)", "18.5"],
        ["Opened in Q2 FY27: Westside", "10"],
        ["Opened in Q2 FY27: Zudio", "19"],
        ["Share of Q2 Zudio openings in Tier II cities and beyond", "85%"],
      ],
      unit: "as stated",
      note: "Newer stores in secondary markets take longer to mature and are not entirely comparable with established stores.",
      source: { doc: DOC, url: URL, slide: 8, pdfPage: 9 },
    },
    {
      id: "same-store-and-mix",
      title: "Same-store growth and category mix, Q2 FY27",
      unlockTopics: ["like-for-like", "same store", "LFL", "existing stores", "categories", "beauty", "online", "demand", "mix"],
      columns: ["Item", "Value"],
      rows: [
        ["Like-for-like growth, fashion portfolio", "mid-single digits"],
        ["Revenue share of emerging categories (beauty, innerwear, footwear)", "over 21%"],
        ["Online revenue growth, H1 FY27", "20%"],
        ["Online share of Westside revenue", "over 6%"],
      ],
      unit: "as stated",
      note: "Like-for-like = revenues of stores open for over 18 months.",
      source: { doc: DOC, url: URL, slide: 9, pdfPage: 10 },
    },
    {
      id: "one-offs",
      title: "Non-operating items",
      unlockTopics: ["other income", "one-off", "exceptional", "asset sale", "below the line", "PAT gap", "tax", "non-operating"],
      columns: ["Item", "Q2 FY26", "Q2 FY27"],
      rows: [["Pre-tax profit on sale of assets (in other income)", "96", "not material"]],
      unit: "₹ crore",
      source: { doc: DOC, url: URL, slide: 10, pdfPage: 11 },
    },
  ],
  checkpoints: [
    {
      id: "op-ebit-growth",
      question:
        "Using the five-year trend, by how much did Trent's quarterly operating EBIT grow year on year, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["five-year-trend"],
      answer: 172,
      tolerance: 1,
      workedAnswer:
        "669 − 497 = ₹172 crore (+35%), while PAT grew only 490 − 451 = ₹39 crore. Operating profit grew much faster than PAT.",
    },
    {
      id: "op-ebit-margin",
      question: "What was Trent's operating EBIT margin in Q2 FY27, to one decimal place? Give a percentage.",
      unit: "%",
      exhibitIds: ["five-year-trend"],
      answer: 11.6,
      tolerance: 0.3,
      workedAnswer: "669 / 5,788 = 11.6%, up from 497 / 4,724 = 10.5% a year earlier: the core business got more profitable.",
    },
  ],
  rootCause:
    "The growth is healthy. Operating EBIT grew 35% (₹172 crore), faster than revenue (23%), and the operating margin rose from about 10.5% to 11.6%. PAT grew only 9% because last year's PAT included a one-off ₹96 crore pre-tax gain from selling assets, which didn't repeat. Growth comes mostly from new stores (29 opened this quarter, mostly Zudio in Tier II cities and beyond); like-for-like growth in existing stores is only mid-single digits, so the risk to watch is same-store momentum and the slower maturity of new stores.",
  rootCauseLeakPhrases: [
    "one-off ₹96 crore",
    "asset sale gain",
    "gain from selling assets",
    "didn't repeat",
    "the growth is healthy",
  ],
  idealStructure: [
    "Check the claim first: compare revenue, operating profit and PAT growth to locate where the gap opens up.",
    "Below operating profit: other income, one-offs, depreciation/lease, tax.",
    "Revenue growth = new stores (count, maturity) + like-for-like growth in existing stores (+ mix, online).",
    "Health tests: operating margin trend, same-store growth, new-store productivity.",
  ],
  rubric: [
    "Structure: splits the gap into operating vs non-operating, and growth into new stores vs like-for-like.",
    "Hypothesis: suspects a below-the-line or one-off effect because operating profit is rising, and tests it.",
    "Maths: operating EBIT up ₹172 crore and a margin of about 11.6%.",
    "Chart reading: spots PAT margin 10% to 8% while operating margin rises, and the ₹96 crore one-off.",
    "Synthesis: answer first (healthy, PAT lag is a one-off), names the real risk (mid-single-digit like-for-like), next steps.",
  ],
  modelAnswer:
    "Trent's growth is healthy; the weak PAT number is a base effect. Operating EBIT rose 35% to ₹669 crore, faster than revenue, and the operating margin improved from about 10.5% to 11.6%. PAT grew only 9% because Q2 FY26 included a one-off ₹96 crore pre-tax gain on asset sales. The real watch-out is where growth comes from: mostly new stores (999 Zudio, 29 openings this quarter, 85% of new Zudios in Tier II and beyond), while like-for-like growth is only mid-single digits. Next steps: track same-store sales and new-store payback by city tier, keep scaling higher-margin emerging categories (21%+ of revenue) and online, and slow openings in clusters where new stores cannibalise existing ones.",
};
