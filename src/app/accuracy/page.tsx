import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";
import { AccuracyStats } from "@/components/accuracy/accuracy-stats";
import type { AccuracySummary, DraftAccuracy } from "@/server/factory/accuracy";
import benchmark from "../../../docs/eval/factory-accuracy.json";

export const metadata: Metadata = {
  title: "How accurate is the AI? | LiveCase",
  description: "LiveCase measures how often its AI case writer copies numbers correctly from official company filings.",
};

type Row = { caseId: string; seconds: number } & (DraftAccuracy | { error: string });
const data = benchmark as { runAt: string; sources: number; failed: number; summary: AccuracySummary; cases: Row[] };

const pct = (part: number, whole: number) => (whole ? `${Math.floor((part / whole) * 1000) / 10}%` : "–");
const day = new Date(data.runAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
const d = (n: number) => ({ "--d": n }) as React.CSSProperties;

export default function AccuracyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <p className="enter label text-muted-foreground">Benchmark / AI case writer</p>
        <h1 className="enter mt-5 text-[clamp(2.8rem,8vw,6.5rem)] uppercase leading-[0.95]" style={d(1)}>
          Does the AI
          <span className="mt-[0.08em] block">
            <span className="mark italic" style={d(1)}>
              make numbers up?
            </span>
          </span>
        </h1>
        <p className="enter mt-8 max-w-2xl text-lg leading-snug" style={d(2)}>
          LiveCase&apos;s case factory asks an AI to turn a company&apos;s results document into a case. We gave it the {data.sources}{" "}
          official sources behind our hand-checked cases and scored its first draft, before any human edit: is every number it wrote
          actually in the document, and does every exhibit point at a real page?
        </p>

        <div className="enter mt-10" style={d(3)}>
          <AccuracyStats summary={data.summary} />
          <p className="label mt-2 text-muted-foreground">
            Run on {day}. {pct(Math.round((data.summary.validRate ?? 0) * data.summary.drafts), data.summary.drafts)} of drafts fit the case format. {data.failed ? `${data.failed} of ${data.sources} drafts failed to come back (AI busy) and aren't counted.` : `All ${data.sources} drafts scored.`}
          </p>
        </div>

        <h2 className="mt-16 text-4xl uppercase">Case by case</h2>
        <div className="-mx-1 mt-4 overflow-x-auto px-1">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="label border-b border-ink text-left text-muted-foreground">
                <th scope="col" className="py-2 font-normal">Source</th>
                <th scope="col" className="py-2 pl-4 text-right font-normal">Numbers in source</th>
                <th scope="col" className="py-2 pl-4 text-right font-normal">Real pages</th>
                <th scope="col" className="py-2 pl-4 text-right font-normal">Publishable as-is</th>
              </tr>
            </thead>
            <tbody>
              {data.cases.map((r) => (
                <tr key={r.caseId} className="border-b border-border">
                  <td className="py-2.5 pr-3">{r.caseId}</td>
                  {"error" in r || !r.valid ? (
                    <td colSpan={3} className="py-2.5 pl-4 text-right text-muted-foreground">
                      {"error" in r ? "No draft (AI unavailable)" : "Draft didn't fit the case format, so nothing to score"}
                    </td>
                  ) : (
                    <>
                      <td className="num py-2.5 pl-4 text-right">
                        {r.numbers.matched}/{r.numbers.total} <span className="text-muted-foreground">({pct(r.numbers.matched, r.numbers.total)})</span>
                      </td>
                      <td className="num py-2.5 pl-4 text-right">
                        {r.pages.matched}/{r.pages.total}
                      </td>
                      <td className="py-2.5 pl-4 text-right">{r.publishable ? <span className="stamp text-rust">Yes</span> : "No"}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="mt-16 grid gap-8 border-t border-ink pt-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl uppercase">How it&apos;s measured</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Every number in every exhibit (table cells and notes) is checked against the source text, sign included. A number counts as
              invented if it appears nowhere in the document. Period labels like Q2 or FY27 and page references aren&apos;t counted.
              The same check runs on every draft an admin makes, and a draft with even one invented number can&apos;t be published.
            </p>
          </div>
          <div>
            <h2 className="text-3xl uppercase">What it doesn&apos;t catch</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              A real number in the wrong row, or a correct number with the wrong meaning, would pass this check. That&apos;s why a person
              reviews every case before it goes live. Run it yourself with <span className="num">npm run eval:factory</span>.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
