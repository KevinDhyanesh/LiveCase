import type { CaseSeed } from "@/server/cases/schema";

// Every piece of the answer key, as text that must never appear in a response before "done".
export function privateStrings(seed: CaseSeed): string[] {
  return [
    seed.rootCause,
    seed.modelAnswer,
    ...seed.rootCauseLeakPhrases,
    ...seed.idealStructure,
    ...seed.rubric,
    ...seed.checkpoints.map((c) => c.workedAnswer),
  ];
}

export function expectNoPrivate(json: string, seed: CaseSeed) {
  const leaks = privateStrings(seed).filter((s) => json.includes(s));
  if (leaks.length) throw new Error(`Answer key leaked: ${leaks.join(" | ")}`);
}
