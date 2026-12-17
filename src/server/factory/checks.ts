import "server-only";
import { CaseSeedSchema, type CaseSeed } from "@/server/cases/schema";

// A number standing on its own (not glued to letters like "FY27" or "Q2").
const NUMBER = /(?<![\w.])(-?)(\d{1,3}(?:,\d{2,3})+|\d+)(\.\d+)?/g;
// References like "slide 17" or "page 18" point at the document, they aren't data.
const REFERENCE_BEFORE = /\b(slide|page|p\.)\s*$/i;

const canonical = (whole: string, frac = "") => String(Math.abs(Number(whole.replace(/,/g, "") + frac)));

function numbersIn(text: string, skipReferences: boolean): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(NUMBER)) {
    if (skipReferences && REFERENCE_BEFORE.test(text.slice(Math.max(0, m.index - 8), m.index))) continue;
    out.push(canonical(m[2], m[3]));
  }
  return out;
}

/** Page numbers marked in the pasted source as "[page N]". */
export function pageMarkers(source: string): Set<number> {
  return new Set([...source.matchAll(/\[page\s+(\d+)\]/gi)].map((m) => Number(m[1])));
}

export type Unmatched = { exhibitId: string; value: string };

/** Every number shown in an exhibit (cells and notes) must appear somewhere in the pasted source. */
export function checkNumbers(seed: CaseSeed, source: string): Unmatched[] {
  const available = new Set(numbersIn(source, false));
  const problems: Unmatched[] = [];
  for (const ex of seed.exhibits) {
    const texts = [...ex.rows.flat().map(String), ex.note ?? ""];
    for (const text of texts) {
      for (const value of numbersIn(text, true)) {
        if (!available.has(value)) problems.push({ exhibitId: ex.id, value });
      }
    }
  }
  return problems;
}

/** Each exhibit's PDF page must be one of the "[page N]" markers in the source. */
export function checkPages(seed: CaseSeed, source: string): { exhibitId: string; pdfPage: number }[] {
  const pages = pageMarkers(source);
  return seed.exhibits
    .filter((e) => !pages.has(e.source.pdfPage))
    .map((e) => ({ exhibitId: e.id, pdfPage: e.source.pdfPage }));
}

export type DraftCheck = {
  seed?: CaseSeed;
  errors: string[];
  unmatched: Unmatched[];
  badPages: { exhibitId: string; pdfPage: number }[];
  publishable: boolean;
};

/** Everything the editor shows, and the gate for publishing. */
export function validateDraft(json: string, source: string): DraftCheck {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch (err) {
    return { errors: [`Not valid JSON: ${(err as Error).message}`], unmatched: [], badPages: [], publishable: false };
  }

  const parsed = CaseSeedSchema.safeParse(raw);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => `${i.path.join(".") || "(top level)"}: ${i.message}`);
    return { errors, unmatched: [], badPages: [], publishable: false };
  }

  const seed = parsed.data;
  const errors: string[] = [];
  const exhibitIds = new Set(seed.exhibits.map((e) => e.id));
  if (exhibitIds.size !== seed.exhibits.length) errors.push("exhibits: each exhibit needs a different id");
  for (const cp of seed.checkpoints)
    for (const id of cp.exhibitIds)
      if (!exhibitIds.has(id)) errors.push(`checkpoints.${cp.id}.exhibitIds: no exhibit called "${id}"`);
  for (const ex of seed.exhibits)
    ex.rows.forEach((row, i) => {
      if (row.length !== ex.columns.length)
        errors.push(`exhibits.${ex.id}.rows.${i}: has ${row.length} cells but ${ex.columns.length} columns`);
    });

  const unmatched = checkNumbers(seed, source);
  const badPages = pageMarkers(source).size
    ? checkPages(seed, source)
    : seed.exhibits.map((e) => ({ exhibitId: e.id, pdfPage: e.source.pdfPage }));
  if (!pageMarkers(source).size) errors.push('source: add page markers like "[page 26]" to the pasted text');

  return {
    seed,
    errors,
    unmatched,
    badPages,
    publishable: errors.length === 0 && unmatched.length === 0 && badPages.length === 0,
  };
}
