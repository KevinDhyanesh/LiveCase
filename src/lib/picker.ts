// Pure helpers for the case picker. Safe for the browser: only public case fields.

export type Difficulty = "Easy" | "Medium" | "Hard";
export const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];

export type PickerCase = {
  id: string;
  title: string;
  company: string;
  caseType: string;
  difficulty: Difficulty;
  /** ISO date, e.g. 2026-12-20 */
  publishedOn: string;
};

const DAY = 24 * 60 * 60 * 1000;

/** Cases published in the 7 days up to `now`, newest first. */
export function newThisWeek<T extends PickerCase>(cases: T[], now: Date): T[] {
  const cutoff = now.getTime() - 7 * DAY;
  return cases
    .filter((c) => {
      const t = Date.parse(`${c.publishedOn}T00:00:00Z`);
      return t >= cutoff && t <= now.getTime();
    })
    .sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
}

export function filterCases<T extends PickerCase>(
  cases: T[],
  filter: { caseType?: string; difficulty?: Difficulty }
): T[] {
  return cases.filter(
    (c) => (!filter.caseType || c.caseType === filter.caseType) && (!filter.difficulty || c.difficulty === filter.difficulty)
  );
}

export function caseTypes(cases: PickerCase[]): string[] {
  return [...new Set(cases.map((c) => c.caseType))].sort((a, b) => a.localeCompare(b));
}
