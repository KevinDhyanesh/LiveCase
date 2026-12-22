import Link from "next/link";
import { nseFilingsUrl, type RefreshRow } from "@/lib/refresh-queue";

const fmtDay = (ymd: string) =>
  new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Which companies have newer quarterly results than their newest case, with a shortcut to draft the next one. */
export function RefreshPanel({ rows }: { rows: RefreshRow[] }) {
  const due = rows.filter((r) => r.due).length;
  return (
    <section aria-labelledby="refresh" className="mt-10 border border-ink bg-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink px-5 py-4">
        <h2 id="refresh" className="font-display text-3xl uppercase leading-none">
          Quarterly refresh
        </h2>
        <p className="label text-muted-foreground">
          {due ? (
            <>
              <span className="num text-rust">{due}</span> due / {rows.length} companies
            </>
          ) : (
            <>All {rows.length} up to date</>
          )}
        </p>
      </div>
      <ul className="divide-y divide-border">
        {rows.map((r) => (
          <li key={r.company} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{r.company}</p>
              <p className="label text-muted-foreground">
                Latest case {r.latest}
                {r.due && r.dueSince && <> / {r.next} results due {fmtDay(r.dueSince)}</>}
              </p>
            </div>
            {r.due ? <span className="stamp text-rust">Due</span> : <span className="label text-muted-foreground">Up to date</span>}
            {r.due && r.nseSymbol && (
              <a href={nseFilingsUrl(r.nseSymbol)} target="_blank" rel="noreferrer" className="link-draw min-h-11 content-center text-sm">
                NSE filings ↗
              </a>
            )}
            {r.due && (
              <Link
                href={`/admin/factory?company=${encodeURIComponent(r.company)}&quarter=${encodeURIComponent(r.next ?? "")}#new-draft`}
                className="btn-ink inline-flex min-h-11 items-center px-3 text-sm"
              >
                Draft {r.next}
              </Link>
            )}
          </li>
        ))}
      </ul>
      <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
        Results count as out on the SEBI deadline: 45 days after a quarter ends, 60 for the year-end quarter. Download the
        results PDF from NSE, then upload it below.
      </p>
    </section>
  );
}
