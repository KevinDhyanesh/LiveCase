import "server-only";
import { CaseSeedSchema, type CaseSeed } from "@/server/cases/schema";

// Any number, including ones glued to text like "Rs.999", with an optional "(" or "-" in front.
// It never starts inside another number (after a digit, or after "1." in a decimal).
const NUMBER = /(?<!\d)(?<!\d\.)(\()?(-)?(\d{1,3}(?:,\d{2,3})+|\d+)(\.\d+)?/g;
// Period labels like Q2, H1, FY27, CY25 or H1FY26 are names, not data.
const LABEL_BEFORE = /(?:^|[^a-z])(q|h|fy|cy)$/i;
// References like "slide 17", "page 18" or the "[page 26]" markers point at the document, they aren't data.
const REFERENCE_BEFORE = /\b(slide|page|p\.)\s*$/i;

type Token = { value: string; negative: boolean; bracketed: boolean };

function tokens(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(NUMBER)) {
    const before = text.slice(Math.max(0, m.index - 12), m.index);
    if (LABEL_BEFORE.test(before) || REFERENCE_BEFORE.test(before)) continue;
    const [, bracket, minus, whole, frac = ""] = m;
    out.push({
      value: String(Number(whole.replace(/,/g, "") + frac)),
      negative: Boolean(minus),
      bracketed: Boolean(bracket),
    });
  }
  return out;
}

/**
 * The numbers a source supports, with their sign. "-0.5" supports only -0.5; "(6%)" is ambiguous in reports
 * (a negative, or just a growth figure in brackets) so it supports both 6 and -6; a plain number only itself.
 */
function sourceValues(source: string): Set<string> {
  const set = new Set<string>();
  for (const t of tokens(source)) {
    if (t.negative) set.add(`-${t.value}`);
    else {
      set.add(t.value);
      if (t.bracketed) set.add(`-${t.value}`);
    }
  }
  return set;
}

/** Page numbers marked in the pasted source as "[page N]". */
export function pageMarkers(source: string): Set<number> {
  return new Set([...source.matchAll(/\[page\s+(\d+)\]/gi)].map((m) => Number(m[1])));
}

export type Unmatched = { exhibitId: string; value: string };

/** Every number shown in an exhibit (cells and notes) must appear somewhere in the pasted source. */
export function checkNumbers(seed: CaseSeed, source: string): Unmatched[] {
  const available = sourceValues(source);
  const problems: Unmatched[] = [];
  for (const ex of seed.exhibits) {
    const texts = [...ex.rows.flat().map(String), ex.note ?? ""];
    for (const text of texts) {
      for (const t of tokens(text)) {
        const ok = t.negative
          ? available.has(`-${t.value}`)
          : t.bracketed
            ? available.has(t.value) || available.has(`-${t.value}`)
            : available.has(t.value);
        if (!ok) problems.push({ exhibitId: ex.id, value: t.negative ? `-${t.value}` : t.value });
      }
    }
  }
  return problems;
}

/** How many numbers the exhibits show (cells and notes), counted the same way checkNumbers checks them. */
export function exhibitNumberCount(seed: CaseSeed): number {
  return seed.exhibits.reduce((n, ex) => n + [...ex.rows.flat().map(String), ex.note ?? ""].reduce((m, t) => m + tokens(t).length, 0), 0);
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
