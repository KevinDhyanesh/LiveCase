"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Scorecard } from "./types";

export function ScorecardCard({ sessionId }: { sessionId: string }) {
  const [card, setCard] = useState<Scorecard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/scorecard`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Could not write your scorecard.");
      else setCard(data as Scorecard);
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !card) return <p className="text-sm text-muted-foreground">Writing your scorecard…</p>;
  if (error && !card)
    return (
      <div role="alert" className="rounded-xl border border-border p-4 text-sm">
        <p className="text-destructive">{error}</p>
        <Button className="mt-3" size="sm" variant="outline" onClick={() => void load()}>Retry scorecard</Button>
      </div>
    );
  if (!card) return null;

  return (
    <section className="rounded-xl border border-border p-4 text-sm" aria-label="Scorecard">
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">Scorecard</h3>
        <p>
          <span className="font-mono text-2xl font-bold text-accent-brand">{card.overall.toFixed(1)}</span>
          <span className="font-mono text-muted-foreground"> / 5</span>
        </p>
      </div>

      <ul className="mt-4 space-y-4">
        {card.skills.map((s) => (
          <li key={s.id}>
            <div className="flex items-center gap-3">
              <span className="w-28 shrink-0 font-medium">{s.label}</span>
              <div className="flex gap-1" aria-hidden>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className={cn("h-1.5 w-6 rounded-full", n <= s.score ? "bg-accent-brand" : "bg-muted")} />
                ))}
              </div>
              <span className="font-mono">{s.score}/5</span>
            </div>
            {s.quotes.map((q) => (
              <p key={q} className="mt-1.5 border-l-2 border-border pl-3 italic text-muted-foreground">“{q}”</p>
            ))}
            <p className="mt-1.5">{s.feedback}</p>
          </li>
        ))}
      </ul>

      <h4 className="mt-5 font-semibold">Sources</h4>
      <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
        {card.sources.map((src) => (
          <li key={`${src.slide}`}>
            <a href={src.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
              {src.doc}
            </a>
            , slide <span className="font-mono">{src.slide}</span> (PDF page <span className="font-mono">{src.pdfPage}</span>)
          </li>
        ))}
      </ul>
    </section>
  );
}
