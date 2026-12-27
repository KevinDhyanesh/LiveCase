"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { activeExhibit, type ExhibitPick } from "@/lib/case-room-motion";
import type { PublicExhibit } from "./types";

const fmt = (v: string | number) => (typeof v === "number" ? v.toLocaleString("en-IN") : v);

type Props = {
  exhibits: PublicExhibit[];
  totalCount: number;
  /** Ids of exhibits that were just unlocked and haven't been seen yet. */
  arriving: string[];
  onArrived: (id: string) => void;
};

export function ExhibitPanel({ exhibits, totalCount, arriving, onArrived }: Props) {
  const [pick, setPick] = useState<ExhibitPick>(null);
  const active = activeExhibit(exhibits, pick);
  const locked = Math.max(0, totalCount - exhibits.length);

  return (
    <section className="flex min-h-0 flex-1 flex-col border border-ink bg-card" aria-label="Exhibits">
      <div className="flex flex-wrap items-center gap-2 border-b border-ink px-4 py-3">
        <h2 className="font-display mr-2 text-3xl uppercase leading-none">Exhibits</h2>
        <div className="flex items-center gap-1.5" role="group" aria-label="Unlocked exhibits">
          {exhibits.map((e, i) => (
            <button
              key={e.id}
              type="button"
              aria-pressed={active?.id === e.id}
              aria-label={`Exhibit ${i + 1}: ${e.title}`}
              onClick={() => setPick({ id: e.id, outOf: exhibits.length })}
              className={cn(
                "pop-in num grid size-11 place-items-center border text-sm transition-all duration-200 active:translate-y-px",
                active?.id === e.id ? "flare border-ink text-ink" : "border-ink/30 text-foreground hover:border-ink"
              )}
            >
              {i + 1}
            </button>
          ))}
          {Array.from({ length: locked }).map((_, i) => (
            <span key={`l${i}`} aria-hidden className="grid size-11 place-items-center border border-dashed border-ink/40 text-muted-foreground">
              <Lock className="size-3.5" />
            </span>
          ))}
        </div>
        {locked > 0 && (
          <span className="label ml-auto text-muted-foreground">
            <span className="num">{locked}</span> locked: ask the right question
          </span>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-5">
        {!active ? (
          <div className="grid h-full min-h-40 place-items-center text-center">
            <p className="max-w-xs text-sm text-muted-foreground">
              No exhibits yet. The interviewer shares data when you ask a question it answers.
            </p>
          </div>
        ) : (
          <ExhibitView
            key={active.id}
            exhibit={active}
            arriving={arriving.includes(active.id)}
            onArrived={() => onArrived(active.id)}
          />
        )}
      </div>
    </section>
  );
}

/**
 * One exhibit. The first time an unlocked exhibit is seen, a grey placeholder of the same shape blurs into it.
 * After that (or on a resumed case) it just rolls open.
 */
function ExhibitView({ exhibit, arriving, onArrived }: { exhibit: PublicExhibit; arriving: boolean; onArrived: () => void }) {
  // Fixed when the exhibit is opened, so finishing one animation never starts another.
  const [phase, setPhase] = useState<"arriving" | "settled" | "opened">(arriving ? "arriving" : "opened");
  // The stamp lands once the exhibit is sharp.
  const stampDelay = phase === "opened" ? undefined : ({ "--d": 12 } as React.CSSProperties);

  return (
    <div
      className="grid grid-cols-1 *:col-start-1 *:row-start-1"
      onAnimationEnd={(e) => {
        // The stamp is the last thing to land.
        if (phase !== "arriving" || e.animationName !== "lc-stamp") return;
        setPhase("settled");
        onArrived();
      }}
    >
      <div className={cn("min-w-0", phase === "arriving" && "sharpen", phase === "opened" && "reveal")}>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-3xl leading-tight">{exhibit.title}</h3>
          <span className={cn("stamp shrink-0 text-rust", phase === "settled" && "[animation:none]")} style={stampDelay}>Unlocked</span>
        </div>
        <p className="label mt-1 text-muted-foreground">{exhibit.unit}</p>
        <div className="-mx-1 mt-4 overflow-x-auto px-1">
          <table className="w-full min-w-[22rem] text-sm">
            <thead>
              <tr className="label border-b border-ink text-left text-muted-foreground">
                {exhibit.columns.map((c, i) => (
                  <th key={c} scope="col" className={cn("py-2 font-normal", i > 0 && "pl-4 text-right")}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {exhibit.rows.map((row, r) => (
                <tr key={r} className="border-b border-border transition-colors hover:bg-amber/20">
                  {row.map((cell, i) => (
                    <td key={i} className={cn("py-2.5", i > 0 ? "num whitespace-nowrap pl-4 text-right" : "pr-3")}>
                      {fmt(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {exhibit.note && <p className="mt-4 border-l-2 border-ember pl-3 text-xs leading-relaxed text-muted-foreground">{exhibit.note}</p>}
        <p className="mt-5 text-xs text-muted-foreground">
          Source:{" "}
          <a href={exhibit.source.url} target="_blank" rel="noreferrer" className="link-draw text-foreground/90 hover:text-foreground">
            {exhibit.source.doc}
          </a>
          {exhibit.source.kind !== "web" && (
            <>
              , slide <span className="num">{exhibit.source.slide}</span> (PDF page <span className="num">{exhibit.source.pdfPage}</span>)
            </>
          )}
        </p>
      </div>
      {phase === "arriving" && <ExhibitSkeleton columns={exhibit.columns.length} rows={exhibit.rows.length} />}
    </div>
  );
}

/** Grey bars where the title, table and source will be. */
function ExhibitSkeleton({ columns, rows }: { columns: number; rows: number }) {
  return (
    <div aria-hidden className="skeleton-out pointer-events-none min-w-0 overflow-hidden">
      <span className="skeleton-bar h-8 w-3/5" />
      <span className="skeleton-bar mt-2 h-3 w-1/4" />
      <div className="mt-6 border-b border-ink/20 pb-3">
        <span className="skeleton-bar h-3 w-full" />
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex justify-between gap-6 border-b border-border py-3">
          {Array.from({ length: columns }, (_, c) => (
            <span key={c} className={cn("skeleton-bar h-4", c === 0 ? "w-2/5" : "w-14")} />
          ))}
        </div>
      ))}
      <span className="skeleton-bar mt-5 h-3 w-1/2" />
    </div>
  );
}
