"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { DIFFICULTIES, caseTypes, filterCases, type Difficulty, type PickerCase } from "@/lib/picker";

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  Easy: "text-emerald-400",
  Medium: "text-accent-brand",
  Hard: "text-rose-400",
};

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        active ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function Tile({ c, isNew }: { c: PickerCase; isNew: boolean }) {
  return (
    <Link
      href={`/case/${c.id}`}
      className="flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent-brand/60"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-wider">
        <span className="text-muted-foreground">{c.caseType}</span>
        <span aria-hidden className="text-muted-foreground">·</span>
        <span className={DIFFICULTY_STYLE[c.difficulty]}>{c.difficulty}</span>
        {isNew && <span className="ml-auto rounded-full bg-accent-brand px-2 py-0.5 text-[10px] font-semibold text-black">New</span>}
      </div>
      <p className="mt-3 text-lg font-bold leading-tight">{c.company}</p>
      <p className="mt-1 text-sm text-muted-foreground">{c.title}</p>
    </Link>
  );
}

export function CasePicker({ cases, newIds }: { cases: PickerCase[]; newIds: string[] }) {
  const [caseType, setCaseType] = useState<string | undefined>();
  const [difficulty, setDifficulty] = useState<Difficulty | undefined>();
  const types = useMemo(() => caseTypes(cases), [cases]);
  const shown = filterCases(cases, { caseType, difficulty });
  const isNew = (id: string) => newIds.includes(id);
  const fresh = newIds.map((id) => cases.find((c) => c.id === id)).filter((c): c is PickerCase => !!c);

  return (
    <div className="mt-8">
      {fresh.length > 0 && (
        <section aria-labelledby="new-this-week" className="mb-10">
          <h2 id="new-this-week" className="text-sm font-semibold">New this week</h2>
          <ul className="mt-3 flex snap-x gap-4 overflow-x-auto pb-3 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]">
            {fresh.map((c) => (
              <li key={c.id} className="w-64 shrink-0 snap-start">
                <Tile c={c} isNew />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Case type">
          <span className="mr-1 text-xs text-muted-foreground">Type</span>
          <Chip active={!caseType} onClick={() => setCaseType(undefined)}>All</Chip>
          {types.map((t) => (
            <Chip key={t} active={caseType === t} onClick={() => setCaseType(caseType === t ? undefined : t)}>{t}</Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Difficulty">
          <span className="mr-1 text-xs text-muted-foreground">Difficulty</span>
          <Chip active={!difficulty} onClick={() => setDifficulty(undefined)}>All</Chip>
          {DIFFICULTIES.map((d) => (
            <Chip key={d} active={difficulty === d} onClick={() => setDifficulty(difficulty === d ? undefined : d)}>{d}</Chip>
          ))}
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        <span className="font-mono">{shown.length}</span> of <span className="font-mono">{cases.length}</span> cases
      </p>
      {shown.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No cases match these filters yet.</p>
      ) : (
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => (
            <li key={c.id}>
              <Tile c={c} isNew={isNew(c.id)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
