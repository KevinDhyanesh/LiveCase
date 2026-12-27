"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { nextLanding } from "@/lib/case-room-motion";
import { cn } from "@/lib/utils";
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

/**
 * Numbers land one by one, like a scoreboard. Each `data-landing` element inside the ref lands when it scrolls
 * into view, queued behind the one before it. Returns each one's delay in ms, by position (undefined = not yet).
 */
function useLandings() {
  const ref = useRef<HTMLElement>(null);
  const [delays, setDelays] = useState<Record<number, number>>({});
  useEffect(() => {
    const targets = [...(ref.current?.querySelectorAll("[data-landing]") ?? [])];
    let previous: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        const landed: Record<number, number> = {};
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          previous = nextLanding(now, previous);
          landed[targets.indexOf(entry.target)] = previous - now;
        }
        setDelays((d) => ({ ...d, ...landed }));
      },
      { threshold: 0.8 }
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);
  const landing = (i: number) => ({
    "data-landing": true,
    "data-landed": i in delays,
    style: { "--land": `${delays[i] ?? 0}ms` } as React.CSSProperties,
  });
  return { ref, landing };
}

/** "Marking your maths…" blurs into "Scorecard ready". */
function MarkingStatus({ ready }: { ready: boolean }) {
  return (
    <p role="status" className="grid w-fit text-[15px] *:col-start-1 *:row-start-1">
      <span aria-hidden={ready || undefined} className={cn(ready && "swap-out")}>
        <span className="shimmer-text">Marking your maths…</span>
      </span>
      {ready && <span className="swap-in font-semibold">Scorecard ready</span>}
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

  if (result && "error" in result)
    return (
      <div role="alert" className="border border-ink p-4 text-sm">
        <p className="text-destructive">{result.error}</p>
        <Button className="mt-3 min-h-11" variant="outline" onClick={retry}>Retry scorecard</Button>
      </div>
    );

  return (
    <div className="space-y-3">
      <MarkingStatus ready={result !== null} />
      {result && <ScorecardBody card={result.card} sessionId={sessionId} caseTitle={caseTitle} />}
    </div>
  );
}

function ScorecardBody({ card, sessionId, caseTitle }: { card: Scorecard; sessionId: string; caseTitle?: string }) {
  const { ref, landing } = useLandings();
  return (
    <section ref={ref} className="reveal border border-ink bg-background p-5 text-sm" aria-label="Scorecard">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <p className="label text-muted-foreground">Scorecard</p>
            <span className="stamp text-rust">Scored</span>
          </div>
          <h3 className="font-display mt-2 text-3xl leading-none">{caseTitle ?? "Your result"}</h3>
        </div>
        <p className="leading-none" {...landing(0)}>
          <span className="sr-only">Overall {card.overall.toFixed(1)} out of 5</span>
          <span aria-hidden className="font-display text-8xl leading-[0.8]">
            {[...card.overall.toFixed(1)].map((ch, i) => (
              <span key={i} className="land" style={{ animationDelay: `calc(var(--land) + ${i * 80}ms)` }}>{ch}</span>
            ))}
          </span>
          <span aria-hidden className="num text-lg text-muted-foreground"> / 5</span>
        </p>
      </div>

      <ul className="mt-6 space-y-5">
        {card.skills.map((s, i) => (
          <li key={s.id}>
            <div className="flex items-center gap-3" {...landing(i + 1)}>
              <span className="w-28 shrink-0 font-medium">{s.label}</span>
              <span className="relative h-3 flex-1 overflow-hidden border border-ink bg-card" aria-hidden>
                <span
                  className="land-bar absolute inset-y-0 left-0 flare"
                  style={{ width: `${(s.score / 5) * 100}%` }}
                />
              </span>
              <span className="num w-9 text-right"><span className="land">{s.score}</span>/5</span>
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
