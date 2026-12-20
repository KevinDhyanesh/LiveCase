import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Jubilant FoodWorks, Letter to Shareholders Q2 FY27 (filed with NSE, 6 Nov 2026)";
const URL = "https://nsearchives.nseindia.in/corporate/JUBLFOOD_06112026152646_LettertoShareholders.pdf";

// Every number below was read from the official letter to shareholders.
// Transcription: sources/jubilant-foodworks-q2-fy27.txt. PDF page = printed page + 1.
export const jubilantFoodworksQ2Fy27: CaseSeed = {
  id: "jubilant-foodworks-q2-fy27",
  title: "Domino's India: more stores, slower stores?",
  company: "Jubilant FoodWorks (Domino's India)",
  caseType: "Growth strategy",
  difficulty: "Medium",
  publishedOn: "2026-12-20",
  prompt:
    "Jubilant FoodWorks runs Domino's in India. Domino's India revenue grew 9.2% year on year in Q2 FY27 while the company kept opening stores. The CEO asks: is our growth coming from the right place, and should we keep opening stores at this pace?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "dominos-india-kpis",
      title: "Domino's India key numbers by quarter",
      unlockTopics: ["revenue", "stores", "store count", "same store", "LFL", "ADS", "daily sales", "gross margin", "orders", "delivery"],
      columns: ["Metric", "Q2 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Revenue (₹ million)", "16,416", "17,646", "17,922"],
        ["Stores", "2,321", "2,513", "2,601"],
        ["Average daily sales per store, ADS (₹ '000)", "78.2", "82.2", "81.4"],
        ["Gross margin", "74.6%", "75.9%", "75.8%"],
      ],
      unit: "as stated",
      note: "Revenue +9.2% and order growth 6.3% year on year. ADS and like-for-like growth are calculated on 1,797 mature stores.",
      source: { doc: DOC, url: URL, slide: 5, pdfPage: 6 },
    },
    {
      id: "channels-and-lfl",
      title: "Like-for-like trend and channels",
      unlockTopics: ["like-for-like", "LFL trend", "dine-in", "takeaway", "DITA", "delivery", "channels", "turnaround", "existing stores"],
      columns: ["Item", "Value"],
      rows: [
        ["Like-for-like growth, Q4 FY26", "0.2%"],
        ["Like-for-like growth, Q1 FY27", "2.5%"],
        ["Like-for-like growth, Q2 FY27", "4.1%"],
        ["DITA-heavy stores with infrastructure upgrades done", "about 20%"],
        ["My Meal value offer", "₹119"],
      ],
      unit: "as stated",
      note: "Delivery channel revenue grew 11.3% and was 75.8% of the mix; dine-in and takeaway (DITA) are showing early signs of recovery.",
      source: { doc: DOC, url: URL, slide: 2, pdfPage: 3 },
    },
    {
      id: "store-additions",
      title: "Stores added in Q2 FY27",
      unlockTopics: ["new stores", "openings", "expansion", "network", "cities", "Popeyes", "store additions"],
      columns: ["Brand", "End of Q1 FY27", "Net additions in Q2", "End of Q2 FY27"],
      rows: [
        ["Domino's India", "2,513", "88", "2,601"],
        ["Popeyes (India)", "88", "11", "99"],
        ["Hong's Kitchen (India)", "28", "–", "28"],
        ["All brands, all countries", "3,712", "108", "3,820"],
      ],
      unit: "stores",
      note: "Domino's India reached 587 cities, adding 47 new cities in the quarter.",
      source: { doc: DOC, url: URL, slide: 4, pdfPage: 5 },
    },
  ],
  checkpoints: [
    {
      id: "store-growth",
      question: "By what percentage did the Domino's India store count grow year on year?",
      unit: "%",
      exhibitIds: ["dominos-india-kpis"],
      answer: 12.1,
      tolerance: 0.2,
      workedAnswer: "2,601 / 2,321 − 1 = 12.1% more stores, against 9.2% more revenue.",
    },
    {
      id: "revenue-per-store-drop",
      question:
        "Revenue per store = quarterly revenue ÷ stores. By what percentage did Domino's India revenue per store fall year on year?",
      unit: "%",
      exhibitIds: ["dominos-india-kpis"],
      answer: 2.6,
      // 0.09, not wider: the exhibits show a 2.5% like-for-like figure, which must not count as this answer.
      tolerance: 0.09,
      workedAnswer:
        "16,416 / 2,321 = ₹7.07 million per store a year ago vs 17,922 / 2,601 = ₹6.89 million now: about 2.6% lower per store.",
    },
  ],
  rootCause:
    "Growth is coming mostly from new stores, not from existing ones. The store count grew 12.1% but revenue only 9.2%, so revenue per store fell about 2.6%. Mature stores are recovering (like-for-like growth 0.2% to 2.5% to 4.1%), so the drag is most plausibly the newer stores: the network keeps entering new cities (47 this quarter), new stores typically ramp up slowly, and some may share demand with nearby stores (the source does not break this down, so these are hypotheses to test). Dine-in and takeaway is still the weak channel; delivery (75.8% of revenue) is growing. So keep expanding but more selectively, judged on new-store payback, and push the dine-in/takeaway turnaround that lifts existing stores.",
  rootCauseLeakPhrases: [
    "mostly from new stores, not from existing",
    "revenue per store fell",
    "new stores typically ramp up slowly",
    "may share demand with nearby stores",
  ],
  idealStructure: [
    "Revenue growth = store count growth + growth per store (like-for-like in mature stores, ramp-up of new stores).",
    "Per-store growth: orders × ticket size, by channel (delivery vs dine-in/takeaway).",
    "New stores: location (new vs existing cities), maturity, cannibalisation.",
    "Decision on expansion pace using unit economics (payback, revenue per store).",
  ],
  rubric: [
    "Structure: splits growth into network expansion vs same-store growth, then by channel; not a generic framework.",
    "Hypothesis: suspects that new stores dilute per-store sales and tests it.",
    "Maths: stores +12.1% and revenue per store about 2.6% lower.",
    "Chart reading: spots the improving like-for-like trend (0.2% to 4.1%), delivery mix 75.8%, and 47 new cities.",
    "Synthesis: answer first (growth is store-led and dilutive per store), then expand selectively plus fix dine-in/takeaway.",
  ],
  modelAnswer:
    "Domino's India's growth is coming from opening stores, not from selling more per store. Stores grew 12.1% but revenue only 9.2%, so revenue per store fell about 2.6%. Existing mature stores are actually improving (like-for-like growth up from 0.2% to 4.1% over three quarters), so the drag is most plausibly newer stores, including those in the 47 new cities added this quarter, which typically take time to ramp up and may take some orders from nearby stores. I'd confirm this with revenue per store by store age and city. Recommendation: keep opening stores but gate them on payback and city-level revenue per store, slow openings in dense clusters, and double down on the dine-in and takeaway turnaround (store upgrades, the ₹119 value meal), since delivery is already 76% of sales and the in-store channel is where existing stores can grow.",
};
