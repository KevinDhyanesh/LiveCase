import Link from "next/link";
import { listCases } from "@/server/cases";
import { toPublicCase } from "@/server/cases/public";

// A plain list of every playable case. The full case picker (filters, "new this week") comes in a later batch.
export default function CasesPage() {
  const cases = listCases().map(toPublicCase);
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <header className="flex items-center justify-between">
        <Link href="/" className="font-mono text-sm font-semibold">LiveCase</Link>
        <Link href="/history" className="text-sm text-muted-foreground hover:text-foreground">Your cases</Link>
      </header>
      <h1 className="mt-10 text-3xl font-bold tracking-tight">Pick a case</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Each case uses a real company&apos;s latest published results. Every number shows its source.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {cases.map((c) => (
          <li key={c.id}>
            <Link
              href={`/case/${c.id}`}
              className="block h-full rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent-brand/60"
            >
              <p className="font-mono text-xs uppercase tracking-wider text-accent-brand">{c.caseType}</p>
              <p className="mt-2 font-semibold">{c.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{c.company}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
