import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { getCase, listCases } from "@/server/cases";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";

const STAGES = ["Clarify", "Structure", "Analyse", "Synthesise"];
const SKILLS: [string, number][] = [
  ["Structure", 4],
  ["Hypothesis", 3],
  ["Maths", 5],
  ["Chart reading", 3],
  ["Synthesis", 4],
];

const d = (n: number) => ({ "--d": n }) as React.CSSProperties;

export default function Home() {
  const cases = listCases();
  const companies = [...new Set(cases.map((c) => c.company.replace(/\s*\(.*\)$/, "")))];
  // A real exhibit from a real case, shown as the product itself.
  const demo = getCase("indigo-q2-fy27")!;
  const ex = demo.exhibits.find((e) => e.id === "cost-breakup")!;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main id="main" className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        {/* ---- Hero ---- */}
        <section className="flex min-h-[calc(100svh-5rem)] flex-col justify-center py-12">
          <p className="enter label text-muted-foreground">Less framework. More judgement.</p>
          <h1 className="mt-6 text-[clamp(3.4rem,11vw,9.5rem)] uppercase leading-[0.88]">
            <span className="enter block" style={d(1)}>
              Stop memorising.
            </span>
            <span className="enter mt-[0.08em] block" style={d(2)}>
              <span className="mark italic" style={d(2)}>
                Start solving.
              </span>
            </span>
          </h1>
          <div className="enter mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10" style={d(3)}>
            <p className="max-w-sm text-lg leading-snug text-pretty">
              Case interviews on the real numbers Indian companies filed this quarter, with an interviewer who pushes back.
            </p>
            <Link href="/cases" className="btn-ember inline-flex h-12 items-center justify-between gap-8 px-5 text-base sm:w-auto">
              Start a practice case <ArrowDownRight className="size-4" aria-hidden />
            </Link>
            <p className="label text-muted-foreground sm:ml-auto sm:text-right">
              <span className="num text-foreground">{cases.length}</span> cases / NSE filings
              <br />
              July to September 2026
            </p>
          </div>
        </section>

        {/* ---- The case room, as a file ---- */}
        <div className="flex items-center justify-between border-y border-ink py-3.5">
          <span className="label">The case room</span>
          <span className="label hidden text-muted-foreground sm:inline">
            {STAGES.map((s, i) => (
              <span key={s} className="ml-5">
                <span className="num">0{i + 1}</span> / {s}
              </span>
            ))}
          </span>
        </div>

        <section className="grid gap-10 py-14 lg:grid-cols-[0.9fr_1.15fr_0.95fr] lg:gap-12 lg:py-20">
          {/* 01 Ask */}
          <div>
            <div className="flex items-baseline gap-3">
              <span className="label num text-muted-foreground">01</span>
              <h2 className="text-5xl leading-none">Ask.</h2>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">The interviewer answers only from the case. Vague questions get vague answers.</p>
            <div className="mt-7 space-y-3 text-sm leading-relaxed" aria-hidden>
              <div className="pop-in border-l-2 border-ink bg-card px-4 py-3" style={{ animationDelay: "500ms" }}>
                <p className="label mb-1 text-muted-foreground">Interviewer</p>
                Revenue is up 25.9% and the airline still lost money. Where would you look first?
              </div>
              <div className="pop-in ml-8 border-l-2 border-ember bg-amber/25 px-4 py-3" style={{ animationDelay: "900ms" }}>
                <p className="label mb-1 text-rust">You</p>
                Costs. Can I see how each cost line moved?
              </div>
            </div>
          </div>

          {/* The exhibit, unlocked */}
          <div className="relative border border-ink bg-card p-5 sm:p-6" aria-label={`Example exhibit: ${ex.title}`}>
            <div className="flex items-center justify-between">
              <span className="label text-muted-foreground">Exhibit / 02</span>
              <span className="stamp text-rust" style={d(4)}>
                Unlocked
              </span>
            </div>
            <p className="mt-4 font-display text-3xl leading-tight">{ex.title}</p>
            <div className="-mx-1 overflow-x-auto px-1">
              <table className="mt-4 w-full min-w-[19rem] text-sm">
                <thead>
                  <tr className="label border-b border-ink text-muted-foreground">
                    {ex.columns.map((c, i) => (
                      <th key={c} scope="col" className={i === 0 ? "py-2 text-left font-normal" : "whitespace-nowrap py-2 pl-3 text-right font-normal"}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ex.rows.slice(0, 4).map((r) => (
                    <tr key={String(r[0])} className="border-b border-border">
                      <td className="py-2.5 pr-2">{r[0]}</td>
                      <td className="num whitespace-nowrap py-2.5 pl-3 text-right text-muted-foreground">{r[1]}</td>
                      <td className="num whitespace-nowrap py-2.5 pl-3 text-right">{r[2]}</td>
                      <td className="num whitespace-nowrap py-2.5 pl-3 text-right font-semibold text-rust">{r[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Source: investor presentation, slide <span className="num">{ex.source.slide}</span> (PDF page{" "}
              <span className="num">{ex.source.pdfPage}</span>)
            </p>
          </div>

          {/* 02 Get scored */}
          <div>
            <div className="flex items-baseline gap-3">
              <span className="label num text-muted-foreground">02</span>
              <h2 className="text-5xl leading-none">Get scored.</h2>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              The server marks your maths. Every quote on the card is something you typed.
            </p>
            <div className="mt-7 flex items-end gap-2">
              <span className="font-display text-8xl leading-[0.8]">3.8</span>
              <span className="num pb-1 text-muted-foreground">/ 5</span>
            </div>
            <ul className="mt-6 space-y-3" aria-label="The five scored skills">
              {SKILLS.map(([s, v], i) => (
                <li key={s}>
                  <div className="flex justify-between text-sm">
                    <span>{s}</span>
                    <span className="num text-muted-foreground">{v}/5</span>
                  </div>
                  <span className="mt-1.5 block h-2 bg-muted">
                    <span className="grow-x flare block h-full" style={{ width: `${v * 20}%`, ...d(i + 4) }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      {/* ---- Flare band: the companies ---- */}
      <section className="flare-flow border-y border-ink text-ink">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <p className="label">On the case list now</p>
          <p className="mt-6 font-display text-4xl leading-[1.05] text-balance sm:text-6xl lg:text-7xl">
            {companies.map((c, i) => (
              <span key={c}>
                <span className={i % 2 ? "italic" : undefined}>{c}</span>
                {i < companies.length - 1 && <span className="opacity-50"> / </span>}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* ---- Close ---- */}
      <section className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="text-[clamp(2.8rem,8vw,7rem)] uppercase leading-[0.9]">
          Your next interview
          <span className="mt-[0.08em] block">
            <span className="mark italic">is a case.</span>
          </span>
        </h2>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link href="/cases" className="btn-ember inline-flex h-12 items-center justify-between gap-8 px-5 text-base">
            Pick a case <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          <Link href="/progress" className="btn-ink inline-flex h-12 items-center justify-between gap-8 px-5 text-base">
            See your progress <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
