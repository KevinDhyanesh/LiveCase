// Pure progress maths for the dashboard. Safe for the browser.
import { DIFFICULTIES, type Difficulty, type PickerCase } from "./picker";

export const SKILL_ORDER = ["structure", "hypothesis", "maths", "chartReading", "synthesis"] as const;
export type SkillKey = (typeof SKILL_ORDER)[number];

export const SKILL_LABELS: Record<SkillKey, string> = {
  structure: "Structure",
  hypothesis: "Hypothesis",
  maths: "Maths",
  chartReading: "Chart reading",
  synthesis: "Synthesis",
};

const TIPS: Record<SkillKey, string> = {
  structure:
    "Before answering, write a 2-level issue tree specific to the company (e.g. revenue = volume × price by segment) and check the buckets don't overlap.",
  hypothesis:
    "Within the first 2 minutes, state one testable hypothesis out loud (\"I suspect input costs, because revenue is growing\") and say which exhibit would prove it.",
  maths:
    "Do every calculation on the scratchpad in ₹ crore, round only at the end, and sanity-check the answer's size against the exhibit before you say it.",
  chartReading:
    "For each exhibit, say the single biggest change first (which line, which period, how big), then what it means for the question.",
  synthesis:
    "End with: answer first, 2-3 reasons each with one number, then 2 concrete next steps. Practise saying it in under 60 seconds.",
};

export type ScoredCase = {
  sessionId: string;
  caseId: string;
  /** epoch ms */
  scoredAt: number;
  overall: number;
  skills: { id: string; score: number }[];
};

export type Progress = {
  history: { sessionId: string; caseId: string; scoredAt: number; overall: number }[];
  skillAverages: { id: SkillKey; label: string; average: number }[];
  averageOverall: number | null;
  weakestSkill: { id: SkillKey; label: string; average: number; tip: string } | null;
  nextDrill: { caseId: string; difficulty: Difficulty; reason: string } | null;
};

const RECENT = 5;
const round1 = (n: number) => Math.round(n * 10) / 10;

function levelFor(averageOverall: number | null): Difficulty {
  if (averageOverall === null || averageOverall < 2.5) return "Easy";
  return averageOverall < 3.5 ? "Medium" : "Hard";
}

export function buildProgress(scored: ScoredCase[], catalog: PickerCase[]): Progress {
  const history = [...scored]
    .sort((a, b) => a.scoredAt - b.scoredAt)
    .map(({ sessionId, caseId, scoredAt, overall }) => ({ sessionId, caseId, scoredAt, overall }));

  const recent = [...scored].sort((a, b) => b.scoredAt - a.scoredAt).slice(0, RECENT);
  const skillAverages = recent.length
    ? SKILL_ORDER.map((id) => {
        const scores = recent.map((s) => s.skills.find((k) => k.id === id)?.score ?? 1);
        return { id, label: SKILL_LABELS[id], average: round1(scores.reduce((a, b) => a + b, 0) / scores.length) };
      })
    : [];
  const averageOverall = recent.length ? round1(recent.reduce((a, s) => a + s.overall, 0) / recent.length) : null;

  // Lowest average; SKILL_ORDER breaks ties because reduce keeps the first minimum.
  const weakest = skillAverages.reduce<(typeof skillAverages)[number] | null>(
    (min, s) => (min === null || s.average < min.average ? s : min),
    null
  );

  return {
    history,
    skillAverages,
    averageOverall,
    weakestSkill: weakest ? { ...weakest, tip: TIPS[weakest.id] } : null,
    nextDrill: pickNextDrill(scored, catalog, levelFor(averageOverall)),
  };
}

function pickNextDrill(scored: ScoredCase[], catalog: PickerCase[], level: Difficulty): Progress["nextDrill"] {
  if (!catalog.length) return null;
  const played = new Set(scored.map((s) => s.caseId));
  const unplayed = catalog.filter((c) => !played.has(c.id));

  if (unplayed.length) {
    // Try the candidate's level first, then the nearest difficulties (harder before easier on a tie).
    const idx = DIFFICULTIES.indexOf(level);
    const order = [...DIFFICULTIES].sort(
      (a, b) =>
        Math.abs(DIFFICULTIES.indexOf(a) - idx) - Math.abs(DIFFICULTIES.indexOf(b) - idx) ||
        DIFFICULTIES.indexOf(b) - DIFFICULTIES.indexOf(a)
    );
    for (const d of order) {
      const pick = unplayed.filter((c) => c.difficulty === d).sort((a, b) => b.publishedOn.localeCompare(a.publishedOn))[0];
      if (pick)
        return {
          caseId: pick.id,
          difficulty: pick.difficulty,
          reason: d === level ? `A ${d.toLowerCase()} case you haven't tried, matched to your recent scores.` : `You've done the ${level.toLowerCase()} cases; this is the closest level you haven't tried.`,
        };
    }
  }

  // Everything played: repeat the case played longest ago.
  const lastPlayed = new Map<string, number>();
  for (const s of scored) lastPlayed.set(s.caseId, Math.max(lastPlayed.get(s.caseId) ?? 0, s.scoredAt));
  const oldest = [...catalog].sort((a, b) => (lastPlayed.get(a.id) ?? 0) - (lastPlayed.get(b.id) ?? 0))[0];
  return { caseId: oldest.id, difficulty: oldest.difficulty, reason: "You've tried every case; replay the one you did longest ago." };
}
