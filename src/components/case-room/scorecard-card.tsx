"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Scorecard } from "./types";

type Result = { card: Scorecard } | { error: string };

async function fetchScorecard(sessionId: string): Promise<Result> {
  try {
    const res = await fetch(`/api/sessions/${sessionId}/scorecard`, { method: "POST" });
    const data = await res.json();
    return res.ok ? { card: data as Scorecard } : { error: data.error ?? "Could not write your scorecard." };
  } catch {
    return { error: "Could not reach the server. Try again." };
  }
}

/** Counts up to the target once (rests at the final value under reduced motion). */
function useCountUp(target: number, ms = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setValue(target));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      setValue(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

function Overall({ value }: { value: number }) {
  const shown = useCountUp(value);
  return (
    <p className="leading-none">
      <span className="sr-only">Overall {value.toFixed(1)} out of 5</span>
      <span aria-hidden className="font-display text-8xl leading-[0.8]">{shown.toFixed(1)}</span>
      <span aria-hidden className="num text-lg text-muted-foreground"> / 5</span>
    </p>
  );
}

export function ScorecardCard({ sessionId, caseTitle }: { sessionId: string; caseTitle?: string }) {
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void fetchScorecard(sessionId).then((r) => {
      if (!cancelled) setResult(r);
    });
    return () => {
      cancelled = true;
    };
  }, [sessionId, attempt]);

  const retry = () => {
    setResult(null);
    setAttempt((n) => n + 1);
  };

  if (!result)
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="typing-dot size-2 bg-ember" /> Writing your scorecard…
      </div>
    );
  if ("error" in result)
    return (
      <div role="alert" className="border border-ink p-4 text-sm">
        <p className="text-destructive">{result.error}</p>
        <Button className="mt-3 min-h-11" variant="outline" onClick={retry}>Retry scorecard</Button>
      </div>
    );

  const { card } = result;
  return (
    <section className="reveal border border-ink bg-background p-5 text-sm" aria-label="Scorecard">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <p className="label text-muted-foreground">Scorecard</p>
            <span className="stamp text-rust">Scored</span>
          </div>
          <h3 className="font-display mt-2 text-3xl leading-none">{caseTitle ?? "Your result"}</h3>
        </div>
        <Overall value={card.overall} />
      </div>

      <ul className="mt-6 space-y-5">
        {card.skills.map((s, i) => (
          <li key={s.id}>
            <div className="flex items-center gap-3">
              <span className="w-28 shrink-0 font-medium">{s.label}</span>
              <span className="relative h-3 flex-1 overflow-hidden border border-ink bg-card" aria-hidden>
                <span
                  className="grow-x absolute inset-y-0 left-0 flare"
                  style={{ width: `${(s.score / 5) * 100}%`, "--d": i } as React.CSSProperties}
                />
              </span>
              <span className="num w-9 text-right">{s.score}/5</span>
            </div>
            {s.quotes.map((q) => (
              <p key={q} className="mt-2 border-l-2 border-ember pl-3 italic text-muted-foreground">“{q}”</p>
            ))}
            <p className="mt-2 leading-relaxed">{s.feedback}</p>
          </li>
        ))}
      </ul>

      <a
        href={`/api/sessions/${sessionId}/share-image`}
        download="livecase-scorecard.png"
        className="btn-ember mt-6 inline-flex min-h-11 items-center gap-2 px-5 text-sm font-semibold"
      >
        <Download className="size-4" aria-hidden /> Download scorecard image
      </a>

      <h4 className="label mt-6 text-muted-foreground">Sources</h4>
      <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
        {card.sources.map((src) => (
          <li key={`${src.url}-${src.slide}`}>
            <a href={src.url} target="_blank" rel="noreferrer" className="link-draw hover:text-foreground">
              {src.doc}
            </a>
            {src.kind !== "web" && (
              <>
                , slide <span className="num">{src.slide}</span> (PDF page <span className="num">{src.pdfPage}</span>)
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
