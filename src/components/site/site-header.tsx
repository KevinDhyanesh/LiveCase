import Link from "next/link";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/cases", label: "Cases" },
  { href: "/progress", label: "Progress" },
  { href: "/history", label: "History" },
];

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-baseline gap-1.5", className)} aria-label="LiveCase home">
      <span aria-hidden className="inline-block size-2 translate-y-[-2px] rounded-full bg-ember transition-transform duration-300 group-hover:scale-125" />
      <span className="font-display text-2xl leading-none tracking-tight">
        Live<span className="italic text-ember">Case</span>
      </span>
    </Link>
  );
}

/** The one header every page uses. `active` underlines the current section. */
export function SiteHeader({ active, right }: { active?: string; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Wordmark />
        <nav aria-label="Main" className="ml-auto flex items-center gap-1 text-sm">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active === l.href ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2.5 transition-colors sm:px-3 hover:text-foreground",
                active === l.href ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <span className={cn(active === l.href && "border-b border-ember pb-0.5")}>{l.label}</span>
            </Link>
          ))}
        </nav>
        {right}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Wordmark className="opacity-80" />
        <p>Simplified for practice. Not investment advice. Not affiliated with any consulting firm.</p>
      </div>
    </footer>
  );
}
