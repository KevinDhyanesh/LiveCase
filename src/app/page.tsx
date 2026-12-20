import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCase, listCases } from "@/server/cases";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";

const STAGES = [
  { n: "01", name: "Clarify", body: "Ask what a consultant would ask before solving. The interviewer answers only from the case." },
  { n: "02", name: "Structure", body: "Lay out your approach. A memorised framework gets pushed back on." },
  { n: "03", name: "Analyse", body: "Ask the right question and an exhibit unlocks. Do the maths; the server checks it." },
  { n: "04", name: "Synthesise", body: "Give the CEO an answer, then see the real one, worked maths and your scorecard." },
];

const SKILLS = ["Structure", "Hypothesis", "Maths", "Chart reading", "Synthesis"];

export default function Home() {
  const cases = listCases();
  const companies = [...new Set(cases.map((c) => c.company.replace(/\s*\(.*\)$/, "")))];
  // A real exhibit from a real case, shown as the product itself.
  const demo = getCase("indigo-q2-fy27")!;
  const ex = demo.exhibits.find((e) => e.id === "cost-breakup")!;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main id="main">
        {/* ---- Hero ---- */}
        <section className="mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-6xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="enter num text-xs uppercase tracking-[0.22em] text-amber">
              Consulting case interview practice
            </p>
            <h1 className="enter mt-5 text-[3.4rem] leading-[0.95] text-balance sm:text-7xl lg:text-[5.4rem]" style={{ "--d": 1 } as React.CSSProperties}>
              Crack cases built on <em className="text-ember">real Indian companies.</em>
            </h1>
            <p className="enter mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground text-pretty" style={{ "--d": 2 } as React.CSSProperties}>
              <span className="num text-foreground">{cases.length}</span> cases built from the July to September 2026 results these companies filed with
              NSE. An AI interviewer pushes back, every number cites its page, and you finish with a scorecard.
            </p>
            <div className="enter mt-9 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ "--d": 3 } as React.CSSProperties}>
              <Link href="/cases" className="btn-ember inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-base font-semibold">
                Start a practice case <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/progress" className="link-draw inline-flex min-h-11 items-center px-2 text-sm text-muted-foreground hover:text-foreground">
                See your progress
              </Link>
            </div>
          </div>

          {/* The case room, as it really looks */}
          <div className="enter relative" style={{ "--d": 2 } as React.CSSProperties} aria-hidden>
            <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(closest-side,oklch(0.72_0.19_47/0.22),transparent)]" />
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/40">
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <span className="size-2.5 rounded-full bg-rust" />
                <span className="size-2.5 rounded-full bg-amber/70" />
                <span className="size-2.5 rounded-full bg-muted" />
                <span className="ml-3 truncate text-xs text-muted-foreground">{demo.title}</span>
                <span className="num ml-auto text-xs text-muted-foreground">
                  12:40 <span className="opacity-60">/ 25:00</span>
                </span>
              </div>
              <div className="space-y-3 p-4">
                <div className="max-w-[88%] rounded-xl bg-muted px-3.5 py-2.5 text-sm leading-relaxed">
                  <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Interviewer</p>
                  Revenue is up 25.9% and the airline still lost money. Where would you look first?
                </div>
                <div className="ml-auto max-w-[80%] rounded-xl bg-ember/15 px-3.5 py-2.5 text-sm leading-relaxed">
                  <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">You</p>
                  Costs. Can I see how each cost line moved?
                </div>
                <div className="reveal rounded-xl border border-ember/40 bg-background/60 p-3.5" style={{ animationDelay: "900ms" }}>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-ember">Exhibit unlocked</p>
                  <p className="mt-1 text-sm font-semibold">{ex.title}</p>
                  <table className="mt-2 w-full text-xs">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {ex.columns.map((c, i) => (
                          <th key={c} scope="col" className={i === 0 ? "py-1 text-left font-medium" : "whitespace-nowrap py-1 pl-3 text-right font-medium"}>
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ex.rows.slice(0, 4).map((r) => (
                        <tr key={String(r[0])} className="border-t border-border/60">
                          <td className="py-1.5 pr-2 text-muted-foreground">{r[0]}</td>
                          <td className="num whitespace-nowrap py-1.5 pl-3 text-right">{r[1]}</td>
                          <td className="num whitespace-nowrap py-1.5 pl-3 text-right">{r[2]}</td>
                          <td className="num whitespace-nowrap py-1.5 pl-3 text-right text-ember">{r[3]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-2 text-[10px] text-muted-foreground">
                    Source: investor presentation, slide <span className="num">{ex.source.slide}</span> (PDF page{" "}
                    <span className="num">{ex.source.pdfPage}</span>)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---- How a case runs ---- */}
        <section className="border-y border-border/60 bg-surface/60">
          <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <h2 className="max-w-2xl text-5xl leading-none sm:text-6xl">
              Four stages, <em className="text-ember">one interviewer</em> who doesn&apos;t let you coast.
            </h2>
            <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {STAGES.map((s) => (
                <li key={s.n} className="group bg-card p-6 transition-colors hover:bg-accent">
                  <span className="num text-sm text-ember">{s.n}</span>
                  <h3 className="font-display mt-6 text-3xl">{s.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                  <span aria-hidden className="mt-6 block h-px w-8 bg-ember transition-all duration-500 group-hover:w-full" />
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---- Scorecard ---- */}
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div>
            <h2 className="text-5xl leading-none sm:text-6xl">
              A scorecard on <em className="text-ember">five skills</em>, with your own words as evidence.
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
              The server marks your maths. The rest is scored against the case rubric, and every quote on the card is
              something you actually typed. Your progress page then names your weakest skill and the next case to drill it.
            </p>
            <Link href="/cases" className="btn-ember mt-8 inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold">
              Pick a case <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ul className="space-y-4 rounded-2xl border border-border bg-card p-6" aria-label="The five scored skills">
            {SKILLS.map((s, i) => (
              <li key={s} className="flex items-center gap-4">
                <span className="w-28 shrink-0 text-sm">{s}</span>
                <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className="grow-x absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-rust to-ember"
                    style={{ width: `${[78, 62, 90, 55, 70][i]}%`, "--d": i } as React.CSSProperties}
                  />
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ---- Companies + close ---- */}
        <section className="border-t border-border/60">
          <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <p className="num text-xs uppercase tracking-[0.22em] text-muted-foreground">On the case list now</p>
            <p className="mt-6 font-display text-4xl leading-tight text-balance sm:text-6xl">
              {companies.map((c, i) => (
                <span key={c}>
                  <span className="transition-colors hover:text-ember">{c}</span>
                  {i < companies.length - 1 && <span className="text-ember/60"> · </span>}
                </span>
              ))}
            </p>
            <Link href="/cases" className="btn-ember mt-12 inline-flex h-12 items-center gap-2 rounded-full px-7 text-base font-semibold">
              Start a practice case <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
