import { parseCaseQuarter, refreshStatus } from "./quarters";

// NSE symbols for the companies on the case list, keyed by the case id's company part.
const NSE_SYMBOLS: Record<string, string> = {
  "asian-paints": "ASIANPAINT",
  indigo: "INDIGO",
  "pi-industries": "PIIND",
  trent: "TRENT",
  "tata-consumer": "TATACONSUM",
  "varun-beverages": "VBL",
  havells: "HAVELLS",
  eternal: "ETERNAL",
  "jubilant-foodworks": "JUBLFOOD",
  "hero-motocorp": "HEROMOTOCO",
  "jubilant-popeyes": "JUBLFOOD",
  "maruti-suzuki": "MARUTI",
  "hdfc-bank": "HDFCBANK",
  "bharti-airtel": "BHARTIARTL",
  tcs: "TCS",
  "ultratech-cement": "ULTRACEMCO",
  "indian-hotels": "INDHOTEL",
  "max-healthcare": "MAXHEALTH",
};

export type RefreshRow = {
  company: string;
  caseId: string;
  latest: string;
  due: boolean;
  next?: string;
  dueSince?: string;
  nseSymbol?: string;
};

const rank = (id: string) => {
  const q = parseCaseQuarter(id)!;
  return q.year * 4 + q.q;
};

/** One row per company: its newest case, and whether newer quarterly results are out. Due rows first. */
export function refreshQueue(cases: { id: string; company: string }[], today: Date): RefreshRow[] {
  const newest = new Map<string, { id: string; company: string }>();
  for (const c of cases) {
    if (!parseCaseQuarter(c.id)) continue;
    const prev = newest.get(c.company);
    if (!prev || rank(c.id) > rank(prev.id)) newest.set(c.company, c);
  }
  return [...newest.values()]
    .map((c): RefreshRow => {
      const status = refreshStatus(parseCaseQuarter(c.id)!, today);
      const key = c.id.replace(/-q[1-4]-(?:fy|cy)\d{2}$/, "");
      return { company: c.company, caseId: c.id, ...status, nseSymbol: NSE_SYMBOLS[key] };
    })
    .sort((a, b) => Number(b.due) - Number(a.due) || a.company.localeCompare(b.company));
}

export const nseFilingsUrl = (symbol: string) =>
  `https://www.nseindia.com/get-quotes/equity?symbol=${encodeURIComponent(symbol)}`;
