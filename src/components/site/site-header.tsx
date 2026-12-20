import Link from "next/link";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/cases", label: "Cases" },
  { href: "/progress", label: "Progress" },
  { href: "/history", label: "History" },
];

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2", className)} aria-label="LiveCase home">
      <span
        aria-hidden
        className="flare grid size-7 place-items-center border border-ink font-display text-lg leading-none text-ink transition-transform duration-300 group-hover:-rotate-6"
      >
        L
      </span>
      <span className="font-display text-[1.7rem] leading-none tracking-tight">
        Live<span className="italic">Case.</span>
      </span>
    </Link>
  );
}

/** The one header every page uses: wordmark, a file-tab note, the nav, and a hard ink rule. */
export function SiteHeader({ active, right }: { active?: string; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-5 sm:h-20 sm:px-8">
        <Wordmark />
        <span className="label hidden text-muted-foreground lg:ml-8 lg:inline">The case interview room / 01</span>
        <nav aria-label="Main" className="ml-auto flex items-center text-sm">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active === l.href ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center whitespace-nowrap px-2.5 transition-colors sm:px-3",
                active === l.href ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className={active === l.href ? "mark" : "link-draw"}>{l.label}</span>
            </Link>
          ))}
        </nav>
        {right}
      </div>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="rule" />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-6xl px-5 sm:px-8">
      <div className="h-px bg-ink" />
      <div className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Wordmark />
        <p className="max-w-sm text-xs text-muted-foreground">
          Simplified for practice. Not investment advice. Not affiliated with any consulting firm.
        </p>
        <span className="label text-muted-foreground">Numbers over hunches.</span>
      </div>
    </footer>
  );
}
