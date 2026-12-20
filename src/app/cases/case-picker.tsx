"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { DIFFICULTIES, caseTypes, filterCases, type Difficulty, type PickerCase } from "@/lib/picker";

const LEVEL: Record<Difficulty, number> = { Easy: 1, Medium: 2, Hard: 3 };

/** Difficulty as filled dots plus the word, so it never relies on colour alone. */
function DifficultyMark({ d }: { d: Difficulty }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className="flex gap-0.5">
        {[1, 2, 3].map((n) => (
          <span key={n} className={cn("size-2 border border-ink", n <= LEVEL[d] ? "bg-ember" : "bg-transparent")} />
        ))}
      </span>
      <span>{d}</span>
    </span>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center border-b px-4 text-sm transition-colors duration-200 active:translate-y-px",
        active ? "border-ink bg-ink text-paper" : "border-border text-muted-foreground hover:border-ink hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function Tile({ c, isNew, n }: { c: PickerCase; isNew: boolean; n?: number }) {
  return (
    <Link href={`/case/${c.id}`} className="lift group flex h-full flex-col border border-ink bg-card p-6">
      <div className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
        {n !== undefined && <span className="num text-foreground">Case / {String(n + 1).padStart(2, "0")}</span>}
        <span>{c.caseType}</span>
        <DifficultyMark d={c.difficulty} />
        {isNew && <span className="stamp ml-auto text-rust">New</span>}
      </div>
      <p className="font-display mt-6 text-4xl leading-[0.95]">{c.company}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.title}</p>
      <span className="mt-auto flex items-center justify-between border-t border-border pt-4 text-sm font-medium">
        <span className="link-draw">Start case</span> <span aria-hidden className="flare grid size-8 place-items-center border border-ink transition-transform duration-300 group-hover:translate-x-1">→</span>
      </span>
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
    <div className="mt-10">
      {/* When every case is new the row would repeat the grid, so the "New" badges carry it instead. */}
      {fresh.length > 0 && fresh.length < cases.length && (
        <section aria-labelledby="new-this-week" className="mb-12">
          <h2 id="new-this-week" className="font-display text-3xl">New this week</h2>
          <ul className="mt-4 flex snap-x gap-4 overflow-x-auto pb-3 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]">
            {fresh.map((c) => (
              <li key={c.id} className="w-72 shrink-0 snap-start">
                <Tile c={c} isNew />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Case type">
          <span className="label mr-2 text-muted-foreground">Type</span>
          <Chip active={!caseType} onClick={() => setCaseType(undefined)}>All</Chip>
          {types.map((t) => (
            <Chip key={t} active={caseType === t} onClick={() => setCaseType(caseType === t ? undefined : t)}>{t}</Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Difficulty">
          <span className="label mr-2 text-muted-foreground">Difficulty</span>
          <Chip active={!difficulty} onClick={() => setDifficulty(undefined)}>All</Chip>
          {DIFFICULTIES.map((d) => (
            <Chip key={d} active={difficulty === d} onClick={() => setDifficulty(difficulty === d ? undefined : d)}>{d}</Chip>
          ))}
        </div>
      </div>

      <p className="label mt-6 text-muted-foreground" aria-live="polite">
        <span className="num">{shown.length}</span> of <span className="num">{cases.length}</span> cases
      </p>
      {shown.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No cases match these filters yet.</p>
      ) : (
        <ul key={`${caseType}-${difficulty}`} className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c, i) => (
            <li key={c.id} className="enter" style={{ "--d": Math.min(i, 8) * 0.5 } as React.CSSProperties}>
              <Tile c={c} isNew={isNew(c.id)} n={i} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
