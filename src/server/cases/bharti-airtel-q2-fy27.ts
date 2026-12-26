import "server-only";
import type { CaseSeed } from "./schema";

const DOC = "Bharti Airtel, Quarterly IR Pack (consolidated), quarter ended 30 September 2026";
const URL = "https://assets.airtel.in/static-assets/cms/investor/docs/quarterly_results/2026-27/Q2/Quarterly-IR-Pack-Bharti-Airtel-Consolidated.pdf";

// Pricing: should Airtel raise mobile prices? Every number is from the official IR pack.
// Transcription: sources/bharti-airtel-q2-fy27.txt. PDF page = printed page + 1.
export const bhartiAirtelQ2Fy27: CaseSeed = {
  id: "bharti-airtel-q2-fy27",
  title: "Airtel: time to raise mobile prices?",
  company: "Bharti Airtel",
  caseType: "Pricing",
  difficulty: "Medium",
  publishedOn: "2026-12-26",
  prompt:
    "Bharti Airtel has 377 million mobile customers in India, and each one pays about ₹271 a month on average. Suppose the head of the India mobile business is thinking about raising prices by about 10%. Should Airtel do it, and if so, how?",
  timerMinutes: 25,
  exhibits: [
    {
      id: "mobile-customers",
      title: "India mobile customers by quarter",
      unlockTopics: ["customers", "subscribers", "ARPU", "churn", "net additions", "leaving", "postpaid", "average revenue"],
      columns: ["Metric", "Q2 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Customers ('000)", "364,192", "376,508", "377,224"],
        ["Net new customers ('000)", "1,396", "3,265", "716"],
        ["Postpaid customers ('000)", "27,523", "30,004", "31,238"],
        ["Monthly churn", "2.9%", "2.6%", "2.9%"],
        ["Average revenue per user, a month (₹)", "256", "264", "271"],
      ],
      unit: "as stated",
      source: { doc: DOC, url: URL, slide: 17, pdfPage: 18 },
    },
    {
      id: "data-usage",
      title: "What customers use, by quarter",
      unlockTopics: ["usage", "data", "GB", "value for money", "consumption", "price per GB", "what customers get", "willingness to pay"],
      columns: ["Metric", "Q2 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Data used per data customer, a month (GB)", "28.3", "34.4", "36.5"],
        ["Total data on the network (million GB)", "24,446", "31,062", "33,358"],
        ["Data customers, share of all customers", "79.5%", "80.5%", "81.0%"],
      ],
      unit: "as stated",
      source: { doc: DOC, url: URL, slide: 17, pdfPage: 18 },
    },
    {
      id: "mobile-financials",
      title: "India mobile business, Q2 FY26 vs Q2 FY27",
      unlockTopics: ["revenue", "profit", "EBITDA", "margin", "capex", "costs", "financials", "investment"],
      columns: ["Metric", "Q2 FY26", "Q2 FY27"],
      rows: [
        ["Revenue", "281,167", "309,431"],
        ["EBITDA", "169,515", "188,735"],
        ["EBITDA margin", "60.3%", "61.0%"],
        ["EBIT", "88,124", "106,756"],
        ["Capex", "42,707", "35,999"],
      ],
      unit: "₹ million, unless stated",
      source: { doc: DOC, url: URL, slide: 12, pdfPage: 13 },
    },
    {
      id: "homes-comparison",
      title: "Airtel's home broadband business, by quarter",
      unlockTopics: ["home broadband", "Homes", "other businesses", "comparison", "bundles", "lower prices", "price and growth", "fibre"],
      columns: ["Metric", "Q2 FY26", "Q1 FY27", "Q2 FY27"],
      rows: [
        ["Homes customers ('000)", "11,928", "14,694", "15,369"],
        ["Average revenue per user, a month (₹)", "534", "523", "509"],
      ],
      unit: "as stated",
      source: { doc: DOC, url: URL, slide: 17, pdfPage: 18 },
    },
  ],
  checkpoints: [
    {
      id: "ten-rupee-gain",
      question:
        "If average revenue per user rose by ₹10 a month and no customer left, how much extra mobile revenue would Airtel earn in a quarter, in ₹ crore?",
      unit: "cr",
      exhibitIds: ["mobile-customers"],
      answer: 1132,
      tolerance: 15,
      workedAnswer: "377.224 million customers × ₹10 × 3 months = ₹11,317 million = about ₹1,132 crore a quarter.",
    },
    {
      id: "break-even-loss",
      question:
        "If Airtel raised average revenue per user by 10%, what share of its customers could it lose before mobile revenue fell below today's level? Give a percentage.",
      unit: "%",
      exhibitIds: ["mobile-customers"],
      answer: 9.1,
      tolerance: 0.2,
      workedAnswer: "Revenue stays level when 1.10 × (1 − loss) = 1, so loss = 1 − 1 ÷ 1.10 = 9.1% of customers.",
    },
  ],
  rootCause:
    "Yes, raise prices, but in steps. Customers get far more for their money than a year ago: data use per data customer rose about 29% while average revenue per user rose about 6%, so revenue per GB fell from roughly ₹9.0 to ₹7.4. A 10% rise breaks even unless about 9.1% of customers leave because of it. The warning sign is in the latest quarter: monthly churn went back up from 2.6% to 2.9% and net new customers fell from 3.3 million to 0.7 million. So start with heavy data users and postpaid, protect entry-level plans, and stop if extra churn nears the break-even. Rivals' prices aren't in the data and must be checked first.",
  rootCauseLeakPhrases: [
    "raise prices, but in steps",
    "revenue per GB fell",
    "protect entry-level plans",
    "start with heavy data users",
  ],
  idealStructure: [
    "Value: what customers get for the price today (data used, revenue per GB) and how that has changed.",
    "Customer reaction: churn, net new customers, and the break-even loss for the price rise.",
    "Competition: whether rivals would follow, and what happens if they don't.",
    "How to do it: which customers and plans first, how large a step, and the signal to stop.",
  ],
  rubric: [
    "Structure: covers value to the customer, likely losses, rivals and how to roll it out; not a list of pricing methods.",
    "Hypothesis: suspects there is room to raise because usage has grown faster than what people pay, and tests it.",
    "Maths: ₹10 more per user is about ₹1,132 crore a quarter; a 10% rise breaks even at a 9.1% customer loss.",
    "Chart reading: notices churn back up to 2.9% and net new customers down to 716 thousand in the latest quarter.",
    "Synthesis: a clear raise, hold or cut answer first, who pays more, the missing rival data named, and a stop signal.",
  ],
  modelAnswer:
    "Raise prices, but in steps and not for everyone at once. Customers are getting much more than they pay for: data use per data customer is up about 29% in a year, while average revenue per user is up only about 6%, from ₹256 to ₹271. Every ₹10 more per user is worth about ₹1,132 crore a quarter if nobody leaves, and a 10% rise pays off unless about 9.1% of customers go because of it. I would still be careful, because the latest quarter shows some strain: monthly churn rose from 2.6% to 2.9% and only 716 thousand customers were added, against 3.3 million the quarter before. So I'd begin with heavy data plans and postpaid, keep the cheapest plans unchanged, and offer family or home broadband bundles to hold on to customers. Before launch, check rivals' prices, which this data doesn't show. Then watch churn weekly in a few regions, and pause if the extra loss gets near half the break-even level.",
};
