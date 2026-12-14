import type { CheckpointState } from "@/server/engine/stages";

export const SKILLS = [
  { id: "structure", label: "Structure" },
  { id: "hypothesis", label: "Hypothesis" },
  { id: "maths", label: "Maths" },
  { id: "chartReading", label: "Chart reading" },
  { id: "synthesis", label: "Synthesis" },
] as const;
export type SkillId = (typeof SKILLS)[number]["id"];

// Maths is marked by the server, never the AI:
// right first try = 5, right on the second try = 3, missed = 1; averaged across checkpoints.
export function mathsScore(checkpoints: CheckpointState[]): number {
  if (!checkpoints.length) return 1;
  const each = checkpoints.map((c) => (c.passed ? (c.attempts <= 1 ? 5 : 3) : 1));
  return Math.round(each.reduce((a, b) => a + b, 0) / each.length);
}

const normalise = (s: string) =>
  s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const stripOuterQuotes = (s: string) => s.replace(/^["'\s]+|["'\s]+$/g, "");

/** Keeps up to 2 quotes that the candidate really wrote (3+ words, verbatim apart from case/spacing/quote marks). */
export function verifyQuotes(quotes: string[], candidateMessages: string[]): string[] {
  const haystack = candidateMessages.map(normalise);
  const kept: string[] = [];
  for (const q of quotes) {
    const clean = stripOuterQuotes(q.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').trim());
    const needle = normalise(clean);
    if (needle.split(" ").length < 3) continue;
    if (haystack.some((h) => h.includes(needle)) && !kept.includes(clean)) kept.push(clean);
    if (kept.length === 2) break;
  }
  return kept;
}
