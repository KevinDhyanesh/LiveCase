import type { AccuracySummary } from "@/server/factory/accuracy";

const pct = (r: number | null) => (r == null ? "–" : `${(Math.floor(r * 1000) / 10).toFixed(1)}%`);

/** The headline accuracy numbers, as big figures with a one-line meaning each. */
export function AccuracyStats({ summary }: { summary: AccuracySummary }) {
  const stats = [
    { label: "Numbers found in the source", value: pct(summary.numberAccuracy), hint: "Share of every number the AI put in an exhibit that appears in the official document." },
    { label: "Invented numbers", value: String(summary.inventedNumbers), hint: "Numbers the AI wrote that the document doesn't contain. Each one blocks publishing." },
    { label: "Exhibits citing a real page", value: pct(summary.pageAccuracy), hint: "Exhibits whose page reference exists in the document." },
    { label: "Publishable with no edits", value: pct(summary.publishableRate), hint: "Drafts that passed every check before a person touched them." },
  ];
  return (
    <dl className="grid gap-px border border-ink bg-ink sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="bg-card p-5">
          <dt className="label text-muted-foreground">{s.label}</dt>
          <dd className="mt-3 font-display text-6xl leading-none">{s.value}</dd>
          <dd className="mt-3 text-xs leading-relaxed text-muted-foreground">{s.hint}</dd>
        </div>
      ))}
    </dl>
  );
}
