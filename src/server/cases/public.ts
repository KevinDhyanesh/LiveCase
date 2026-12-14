import "server-only";
import type { CaseSeed, Exhibit, Source } from "./schema";

// The browser only ever sees these shapes. They are built field by field
// (an allow-list), so a new private field added to the seed can't slip through.

export type PublicCase = {
  id: string;
  title: string;
  company: string;
  caseType: string;
  prompt: string;
  timerMinutes: number;
  exhibits: { id: string; title: string }[];
  checkpoints: { id: string; question: string; unit: "%" | "cr" }[];
};

export type PublicExhibit = {
  id: string;
  title: string;
  columns: string[];
  rows: (string | number)[][];
  unit: string;
  note?: string;
  source: Source;
};

export function toPublicCase(seed: CaseSeed): PublicCase {
  return {
    id: seed.id,
    title: seed.title,
    company: seed.company,
    caseType: seed.caseType,
    prompt: seed.prompt,
    timerMinutes: seed.timerMinutes,
    exhibits: seed.exhibits.map((e) => ({ id: e.id, title: e.title })),
    checkpoints: seed.checkpoints.map((c) => ({
      id: c.id,
      question: c.question,
      unit: c.unit,
    })),
  };
}

// Used only once an exhibit has been released to the candidate.
export function toPublicExhibit(ex: Exhibit): PublicExhibit {
  return {
    id: ex.id,
    title: ex.title,
    columns: [...ex.columns],
    rows: ex.rows.map((r) => [...r]),
    unit: ex.unit,
    ...(ex.note ? { note: ex.note } : {}),
    source: { ...ex.source },
  };
}
