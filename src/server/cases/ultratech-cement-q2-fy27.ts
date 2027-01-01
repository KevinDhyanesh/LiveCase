import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "UltraTech Cement, Q2 FY27 Results Presentation (filed with NSE, 19 Oct 2026)";
const URL = "https://nsearchives.nseindia.com/corporate/ULTRACEMCO1_19102026140953_SEinvestorpresentation.pdf";

// Transcription: sources/ultratech-cement-q2-fy27.txt. PDF page = printed slide + 1.
export const ultratechCementQ2Fy27: CaseSeed = {
  id: "ultratech-cement-q2-fy27",
  title: "UltraTech: more cement, or more profit per tonne?",
  company: "UltraTech Cement",
  caseType: "Growth",
  difficulty: "Easy",
  publishedOn: "2027-01-01",
  prompt:
    "UltraTech, India's largest cement maker, grew net profit from ₹1,238 crore to ₹1,501 crore in Q2 FY27. The CFO asks: did this come mainly from selling more cement or from earning more on each tonne, and what should we focus on next?",
  timerMinutes: 20,
  exhibits: [
    {
      id: "volume-and-profit",
      title: "Cement sold and operating profit",
      unlockTopics: ["volume", "tonnes sold", "sales volume", "EBITDA", "operating profit", "profit", "demand", "growth"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Volume sold (million tonnes)", "33.9", "38.2"],
        ["Operating EBITDA (₹ crore)", "3,094", "3,721"],
        ["Profit after tax (₹ crore)", "1,238", "1,501"],
      ],
      unit: "as stated",
      note: "The company reports volume growth of 12.9%.",
      source: { doc: DOC, url: URL, slide: 2, pdfPage: 3 },
    },
    {
      id: "per-tonne",
      title: "Profit per tonne and plant use, Q2 FY27",
      unlockTopics: ["profit per tonne", "EBITDA per tonne", "unit economics", "margin", "capacity", "utilisation", "plants"],
      columns: ["Metric", "Q2 FY27", "Change from a year ago"],
      rows: [
        ["Operating EBITDA per tonne", "₹974", "up ₹60"],
        ["Capacity utilisation", "71%", "up 500 basis points"],
        ["Cement capacity (million tonnes a year)", "210.1", "was 192.3"],
      ],
      unit: "as stated",
      note: "100 basis points = one percentage point.",
      source: { doc: DOC, url: URL, slide: 2, pdfPage: 3 },
    },
    {
      id: "price",
      title: "Average selling price of grey cement in India",
      unlockTopics: ["price", "pricing", "realisation", "selling price", "revenue per tonne", "discounts"],
      columns: ["Quarter", "Price (₹ per tonne)"],
      rows: [
        ["Q2 FY26", "5,076"],
        ["Q1 FY27", "5,218"],
        ["Q2 FY27", "5,176"],
      ],
      unit: "₹ per tonne, after GST and discounts",
      source: { doc: DOC, url: URL, slide: 20, pdfPage: 21 },
    },
    {
      id: "costs",
      title: "Main costs of grey cement, Q2 FY27",
      unlockTopics: ["costs", "fuel", "power", "logistics", "freight", "raw material", "cost per tonne", "input costs"],
      columns: ["Cost", "₹ per tonne", "Change from a year ago"],
      rows: [
        ["Logistics", "1,136", "up 0.1%"],
        ["Fuel", "1,030", "up 14%"],
        ["Raw material", "718", "up 6%"],
        ["Power", "337", "down 12%"],
      ],
      unit: "₹ per tonne",
      source: { doc: DOC, url: URL, slide: 22, pdfPage: 23 },
    },
  ],
  checkpoints: [
    {
      id: "ebitda-growth",
      question: "By what percentage did operating EBITDA grow from Q2 FY26 to Q2 FY27?",
      unit: "%",
      exhibitIds: ["volume-and-profit"],
      answer: 20.3,
      tolerance: 0.4,
      workedAnswer: "(3,721 − 3,094) ÷ 3,094 = 627 ÷ 3,094 = 20.3%.",
    },
    {
      id: "per-tonne-growth",
      question: "Operating EBITDA per tonne rose by ₹60 to ₹974. What percentage increase is that?",
      unit: "%",
      exhibitIds: ["per-tonne"],
      answer: 6.56,
      tolerance: 0.2,
      workedAnswer: "Last year it was 974 − 60 = ₹914, so the increase is 60 ÷ 914 = 6.6%.",
    },
  ],
  rootCause:
    "Mostly volume. Operating EBITDA grew 20.3%: tonnes sold grew 12.9% while profit per tonne grew only about 6.6%, so extra cement explains roughly two-thirds of the gain. On profit per tonne, a 2% higher price and cheaper power helped, while fuel (up 14%) and raw material (up 6%) hurt. Those items alone don't explain the full ₹60 rise, so a good candidate asks what else fell (the exhibits don't show every cost). With plants only 71% used, there is still room to sell more, and fuel cost is the main thing to watch.",
  rootCauseLeakPhrases: ["mostly volume", "two-thirds of the gain", "extra cement explains", "fuel cost is the main thing to watch"],
  idealStructure: [
    "Split profit into two parts: tonnes sold × profit per tonne.",
    "Tonnes sold: demand, new capacity and how full the plants are.",
    "Profit per tonne: selling price minus fuel, power, raw material and logistics costs.",
    "Compare the two growth rates, then decide what to focus on next.",
  ],
  rubric: [
    "Structure: splits profit into tonnes sold × profit per tonne, then price and costs under profit per tonne.",
    "Hypothesis: says early which of the two probably matters more and tests it with data.",
    "Maths: operating EBITDA up about 20.3% and EBITDA per tonne up about 6.6%.",
    "Chart reading: spots that volume grew faster than profit per tonne, and that fuel rose 14% while power fell 12%.",
    "Synthesis: answers first (mainly volume), gives two numbers as proof and one clear next step.",
  ],
  modelAnswer:
    "Mainly from selling more cement. Operating EBITDA grew 20.3%, from ₹3,094 crore to ₹3,721 crore. Tonnes sold grew 12.9%, while profit per tonne grew about 6.6% (₹914 to ₹974), so volume did about two-thirds of the work. Profit per tonne still improved. The average price rose about 2% and power cost fell 12%, but fuel rose 14% and raw material 6%. Those don't add up to the full ₹60, so some other cost per tonne must have fallen too, and I would ask for the full cost list. Recommendation: keep pushing volume, because plants are only 71% used and capacity has just grown to 210.1 million tonnes, and protect profit per tonne by cutting fuel cost. Risk: selling harder could push prices down, and price already slipped from ₹5,218 to ₹5,176 since last quarter. Next step: check which regions have spare capacity and steady prices.",
};
