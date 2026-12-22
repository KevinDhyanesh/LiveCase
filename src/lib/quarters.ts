// Quarter maths for keeping cases fresh.
// Indian fiscal year: Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec, Q4 Jan–Mar; FY27 = Apr 2026 to Mar 2027.
// Calendar-year companies ("cy") use Jan–Mar as Q1.
// SEBI LODR: quarterly results within 45 days of quarter end, year-end (Q4) results within 60 days.

export type Basis = "fy" | "cy";
export type Quarter = { basis: Basis; year: number; q: 1 | 2 | 3 | 4 };

const DAY = 86_400_000;

export function parseCaseQuarter(caseId: string): Quarter | null {
  const m = /-q([1-4])-(fy|cy)(\d{2})$/.exec(caseId);
  return m ? { basis: m[2] as Basis, year: Number(m[3]), q: Number(m[1]) as Quarter["q"] } : null;
}

export const quarterLabel = (x: Quarter) => `Q${x.q} ${x.basis.toUpperCase()}${String(x.year).padStart(2, "0")}`;

export function nextQuarter(x: Quarter): Quarter {
  return x.q === 4 ? { ...x, year: x.year + 1, q: 1 } : { ...x, q: (x.q + 1) as Quarter["q"] };
}

const rank = (x: Quarter) => x.year * 4 + x.q;

/** Last day of the quarter, as a UTC date. */
function quarterEnd(x: Quarter): Date {
  // Calendar month index (0-11) of the quarter's last month, and its calendar year (4 digits).
  const fyMonths = [5, 8, 11, 2]; // Jun, Sep, Dec, Mar
  const cyMonths = [2, 5, 8, 11]; // Mar, Jun, Sep, Dec
  const month = (x.basis === "fy" ? fyMonths : cyMonths)[x.q - 1];
  const calYear = 2000 + (x.basis === "fy" && x.q < 4 ? x.year - 1 : x.year);
  return new Date(Date.UTC(calYear, month + 1, 0));
}

/** The day results for this quarter are due (and so count as released). */
export function releaseDate(x: Quarter): Date {
  return new Date(quarterEnd(x).getTime() + (x.q === 4 ? 60 : 45) * DAY);
}

const ymd = (dt: Date) => dt.toISOString().slice(0, 10);
// Compare dates as India sees them: results deadlines are Indian calendar days.
const istDay = (dt: Date) => ymd(new Date(dt.getTime() + 5.5 * 3_600_000));

/** The newest quarter whose results deadline has passed on `today`. */
export function latestReleased(basis: Basis, today: Date): Quarter {
  const t = istDay(today);
  // Start a couple of years ahead and walk back; quarters are tiny, so this is cheap and obviously right.
  const year = Number(t.slice(2, 4)) + 2;
  let x: Quarter = { basis, year, q: 4 };
  while (ymd(releaseDate(x)) > t) x = x.q === 1 ? { basis, year: x.year - 1, q: 4 } : { ...x, q: (x.q - 1) as Quarter["q"] };
  return x;
}

export type RefreshStatus = { due: false; latest: string } | { due: true; latest: string; next: string; dueSince: string };

/** Whether a company's newest case is behind the newest released quarter. */
export function refreshStatus(caseQuarter: Quarter, today: Date): RefreshStatus {
  const released = latestReleased(caseQuarter.basis, today);
  if (rank(caseQuarter) >= rank(released)) return { due: false, latest: quarterLabel(caseQuarter) };
  const next = nextQuarter(caseQuarter);
  return { due: true, latest: quarterLabel(caseQuarter), next: quarterLabel(next), dueSince: ymd(releaseDate(next)) };
}
