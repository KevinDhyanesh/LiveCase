"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { PublicExhibit } from "./types";

const fmt = (v: string | number) => (typeof v === "number" ? v.toLocaleString("en-IN") : v);

export function ExhibitPanel({
  exhibits,
  totalCount,
}: {
  exhibits: PublicExhibit[];
  totalCount: number;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const active = exhibits.find((e) => e.id === selected) ?? exhibits.at(-1);
  const locked = totalCount - exhibits.length;

  return (
    <section className="flex min-h-0 flex-col rounded-xl border border-border bg-card" aria-label="Exhibits">
      <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
        <h2 className="mr-2 text-sm font-semibold">Exhibits</h2>
        {exhibits.map((e, i) => (
          <button
            key={e.id}
            type="button"
            onClick={() => setSelected(e.id)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs",
              active?.id === e.id ? "bg-accent-brand text-black" : "bg-muted text-foreground hover:bg-muted/70"
            )}
          >
            <span className="font-mono">{i + 1}</span>
          </button>
        ))}
        {locked > 0 && (
          <span className="text-xs text-muted-foreground">
            <span className="font-mono">{locked}</span> locked. Ask the right question to unlock.
          </span>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-4">
        {!active ? (
          <p className="text-sm text-muted-foreground">
            No exhibits yet. The interviewer shares data when you ask a question it answers.
          </p>
        ) : (
          <div>
            <h3 className="font-semibold">{active.title}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{active.unit}</p>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  {active.columns.map((c, i) => (
                    <th key={c} className={cn("py-2 font-medium", i > 0 && "text-right")}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {active.rows.map((row, r) => (
                  <tr key={r} className="border-b border-border/50">
                    {row.map((cell, i) => (
                      <td key={i} className={cn("py-2", i > 0 && "text-right font-mono tabular-nums")}>
                        {fmt(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {active.note && <p className="mt-3 text-xs text-muted-foreground">{active.note}</p>}
            <p className="mt-4 text-xs text-muted-foreground">
              Source:{" "}
              <a href={active.source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
                {active.source.doc}
              </a>
              , slide <span className="font-mono">{active.source.slide}</span> (PDF page{" "}
              <span className="font-mono">{active.source.pdfPage}</span>)
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
