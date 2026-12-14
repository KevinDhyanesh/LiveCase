import type { CaseSeed } from "@/server/cases/schema";
import type { Stage } from "./stages";

// Returns the exhibit ids to release now: only ids that exist in the seed,
// not released before, and never while the candidate is still clarifying or after the case ends.
export function releaseExhibits(
  stage: Stage,
  requested: string[],
  seed: CaseSeed,
  already: string[]
): string[] {
  if (stage === "clarify" || stage === "done") return [];
  const known = new Set(seed.exhibits.map((e) => e.id));
  const out: string[] = [];
  for (const id of requested) {
    if (known.has(id) && !already.includes(id) && !out.includes(id)) out.push(id);
  }
  return out;
}
