import "server-only";
import { exhibitNumberCount, validateDraft } from "./checks";

// How accurate is the AI's raw draft, before any human edit?
export type DraftAccuracy = {
  /** The JSON parsed and matched the case schema. */
  valid: boolean;
  /** Exhibit numbers (cells and notes), and how many of them appear in the source text. */
  numbers: { total: number; matched: number };
  /** Exhibits, and how many cite a page that exists in the source. */
  pages: { total: number; matched: number };
  /** Passed every check with no edits. */
  publishable: boolean;
};

export function measureDraft(seedJson: string, source: string): DraftAccuracy {
  const check = validateDraft(seedJson, source);
  if (!check.seed) return { valid: false, numbers: { total: 0, matched: 0 }, pages: { total: 0, matched: 0 }, publishable: false };
  const total = exhibitNumberCount(check.seed);
  const exhibits = check.seed.exhibits.length;
  return {
    valid: true,
    numbers: { total, matched: total - check.unmatched.length },
    pages: { total: exhibits, matched: exhibits - check.badPages.length },
    publishable: check.publishable,
  };
}

export type AccuracySummary = {
  drafts: number;
  validRate: number | null;
  /** Share of all exhibit numbers that are in the source (pooled, so big drafts weigh more). */
  numberAccuracy: number | null;
  /** Numbers the AI wrote that the source doesn't contain. */
  inventedNumbers: number;
  pageAccuracy: number | null;
  publishableRate: number | null;
};

const rate = (part: number, whole: number) => (whole ? part / whole : null);

export function summarise(results: DraftAccuracy[]): AccuracySummary {
  const sum = (f: (r: DraftAccuracy) => number) => results.reduce((n, r) => n + f(r), 0);
  const numbersTotal = sum((r) => r.numbers.total);
  const numbersMatched = sum((r) => r.numbers.matched);
  return {
    drafts: results.length,
    validRate: rate(sum((r) => Number(r.valid)), results.length),
    numberAccuracy: rate(numbersMatched, numbersTotal),
    inventedNumbers: numbersTotal - numbersMatched,
    pageAccuracy: rate(sum((r) => r.pages.matched), sum((r) => r.pages.total)),
    publishableRate: rate(sum((r) => Number(r.publishable)), results.length),
  };
}
