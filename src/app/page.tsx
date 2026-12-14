import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const points = [
  {
    n: "01",
    title: "Fresh",
    body: "Cases are built from companies' latest results and reports.",
  },
  {
    n: "02",
    title: "Verifiable",
    body: "Every number in an exhibit shows its source: document and page.",
  },
  {
    n: "03",
    title: "India-first",
    body: "Indian companies, Indian roles, and ₹ lakh and crore maths.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-5xl px-6 py-6">
        <span className="font-mono text-sm font-semibold tracking-tight">
          LiveCase
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Case interview practice
        </p>

        <h1 className="mt-6 max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight text-balance sm:text-7xl">
          Crack cases built on{" "}
          <span className="text-accent-brand">real company numbers.</span>
        </h1>

        <p className="mt-6 max-w-xl text-lg text-muted-foreground text-pretty">
          Practise with an AI interviewer that pushes back, using the latest
          public numbers of Indian companies. Then get a scorecard on how you
          did.
        </p>

        <div className="mt-10">
          {/* The one call to action. Goes straight to the first case until the case picker exists. */}
          <Link
            href="/case/asian-paints-q2-fy27"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 gap-2 rounded-full bg-accent-brand px-6 text-base font-semibold text-black hover:bg-accent-brand/85"
            )}
          >
            Start a practice case
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <ul className="mt-20 grid gap-8 border-t border-border pt-10 sm:grid-cols-3">
          {points.map((p) => (
            <li key={p.n}>
              <span className="font-mono text-sm text-accent-brand">{p.n}</span>
              <h2 className="mt-2 text-lg font-semibold">{p.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{p.body}</p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="mx-auto w-full max-w-5xl px-6 py-8">
        <p className="text-xs text-muted-foreground">
          Simplified for practice. Not investment advice. Not affiliated with
          any consulting firm.
        </p>
      </footer>
    </div>
  );
}
