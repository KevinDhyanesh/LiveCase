"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PublicExhibit } from "./types";

const fmt = (v: string | number) => (typeof v === "number" ? v.toLocaleString("en-IN") : v);

export function ExhibitPanel({ exhibits, totalCount }: { exhibits: PublicExhibit[]; totalCount: number }) {
  const [selected, setSelected] = useState<string | null>(null);
  const active = exhibits.find((e) => e.id === selected) ?? exhibits.at(-1);
  const locked = Math.max(0, totalCount - exhibits.length);

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-2xl border border-border bg-card" aria-label="Exhibits">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <h2 className="font-display mr-2 text-2xl leading-none">Exhibits</h2>
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Unlocked exhibits">
          {exhibits.map((e, i) => (
            <button
              key={e.id}
              type="button"
              role="tab"
              aria-selected={active?.id === e.id}
              aria-label={`Exhibit ${i + 1}: ${e.title}`}
              onClick={() => setSelected(e.id)}
              className={cn(
                "pop-in num grid size-9 place-items-center rounded-lg text-sm transition-all duration-200 active:scale-95",
                active?.id === e.id ? "bg-ember text-primary-foreground" : "bg-muted text-foreground hover:bg-accent"
              )}
            >
              {i + 1}
            </button>
          ))}
          {Array.from({ length: locked }).map((_, i) => (
            <span key={`l${i}`} aria-hidden className="grid size-9 place-items-center rounded-lg border border-dashed border-border text-muted-foreground">
              <Lock className="size-3.5" />
            </span>
          ))}
        </div>
        {locked > 0 && (
          <span className="ml-auto text-xs text-muted-foreground">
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
          <div key={active.id} className="reveal">
            <h3 className="font-display text-2xl leading-tight">{active.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{active.unit}</p>
            <div className="-mx-1 mt-4 overflow-x-auto px-1">
              <table className="w-full min-w-[22rem] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                    {active.columns.map((c, i) => (
                      <th key={c} scope="col" className={cn("py-2 font-medium", i > 0 && "pl-4 text-right")}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {active.rows.map((row, r) => (
                    <tr key={r} className="border-b border-border/50 transition-colors hover:bg-accent/50">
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
            {active.note && <p className="mt-4 border-l-2 border-ember/60 pl-3 text-xs leading-relaxed text-muted-foreground">{active.note}</p>}
            <p className="mt-5 text-xs text-muted-foreground">
              Source:{" "}
              <a href={active.source.url} target="_blank" rel="noreferrer" className="link-draw text-foreground/90 hover:text-foreground">
                {active.source.doc}
              </a>
              , slide <span className="num">{active.source.slide}</span> (PDF page <span className="num">{active.source.pdfPage}</span>)
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
