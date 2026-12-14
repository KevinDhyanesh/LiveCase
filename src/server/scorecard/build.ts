import "server-only";
import { z } from "zod";
import type { CaseSeed, Source } from "@/server/cases/schema";
import type { AiProvider } from "@/server/ai/types";
import { AiUnavailableError, isQuotaError } from "@/server/ai/errors";
import type { Session } from "@/server/session/store";
import { SKILLS, mathsScore, verifyQuotes, type SkillId } from "./score";

export type ScorecardSkill = { id: SkillId; label: string; score: number; quotes: string[]; feedback: string };
export type Scorecard = {
  skills: ScorecardSkill[];
  overall: number;
  modelAnswer: string;
  workedMaths: string[];
  sources: Source[];
};

const AiSkill = z.object({
  id: z.string(),
  score: z.unknown(),
  quotes: z.array(z.string()).default([]),
  feedback: z.string().default(""),
});
const AiScorecard = z.object({ skills: z.array(AiSkill) });

const SCORECARD_JSON_SCHEMA = {
  type: "object",
  properties: {
    skills: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string", enum: ["structure", "hypothesis", "chartReading", "synthesis"] },
          score: { type: "integer", minimum: 1, maximum: 5 },
          quotes: { type: "array", items: { type: "string" }, maxItems: 2 },
          feedback: { type: "string" },
        },
        required: ["id", "score", "quotes", "feedback"],
      },
    },
  },
  required: ["skills"],
} as const;

function clampScore(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return 1;
  return Math.min(5, Math.max(1, Math.round(n)));
}

function buildPrompt(seed: CaseSeed, session: Session): string {
  const transcript = session.history
    .map((m) => `${m.role === "user" ? "CANDIDATE" : "INTERVIEWER"}: ${m.text}`)
    .join("\n");
  // Maths is scored by the server, so its rubric line (which contains the answers) is left out.
  const rubric = seed.rubric.filter((r) => !r.startsWith("Maths")).join("\n- ");
  return `You are grading a consulting case interview. Be strict and specific; no praise words.

CASE: ${seed.title}. ${seed.prompt}
ROOT CAUSE (the answer): ${seed.rootCause}
GOOD STRUCTURE: ${seed.idealStructure.join(" / ")}
RUBRIC:
- ${rubric}

Score these 4 skills from 1 (weak) to 5 (excellent): structure, hypothesis, chartReading, synthesis.
For each: up to 2 quotes copied EXACTLY, word for word, from CANDIDATE lines only (never from the interviewer), and one sentence of feedback saying what to do better next time.
If a skill was never shown, score 1 and say so.

TRANSCRIPT:
${transcript}`;
}

export async function buildScorecard(seed: CaseSeed, session: Session, ai: AiProvider): Promise<Scorecard> {
  let parsed: z.infer<typeof AiScorecard> | null = null;
  let quota = false;
  for (let attempt = 0; attempt < 2 && !parsed; attempt++) {
    try {
      const raw = await ai.generateJson({
        system: buildPrompt(seed, session),
        messages: [{ role: "user", text: "Grade this case now." }],
        jsonSchema: SCORECARD_JSON_SCHEMA,
      });
      const result = AiScorecard.safeParse(JSON.parse(raw));
      if (result.success) parsed = result.data;
    } catch (err) {
      quota = isQuotaError(err);
      console.warn("[livecase] scorecard AI call failed", { attempt, sessionId: session.id, err: String(err).slice(0, 300) });
    }
  }
  if (!parsed) throw new AiUnavailableError(quota ? "quota" : "busy");

  const candidate = session.history.filter((m) => m.role === "user").map((m) => m.text);
  const skills: ScorecardSkill[] = SKILLS.map(({ id, label }) => {
    const fromAi = parsed.skills.find((s) => s.id === id);
    if (id === "maths") {
      return {
        id,
        label,
        score: mathsScore(session.checkpoints),
        quotes: verifyQuotes(fromAi?.quotes ?? [], candidate),
        feedback:
          fromAi?.feedback ||
          "Scored from your maths checks: 5 if right first time, 3 if right on the second try, 1 if missed.",
      };
    }
    if (!fromAi) return { id, label, score: 1, quotes: [], feedback: "Not shown in this case." };
    return {
      id,
      label,
      score: clampScore(fromAi.score),
      quotes: verifyQuotes(fromAi.quotes, candidate),
      feedback: fromAi.feedback || "No feedback given.",
    };
  });

  const overall = Math.round((skills.reduce((a, s) => a + s.score, 0) / skills.length) * 10) / 10;
  return {
    skills,
    overall,
    modelAnswer: seed.modelAnswer,
    workedMaths: seed.checkpoints.map((c) => c.workedAnswer),
    sources: seed.exhibits.map((e) => ({ ...e.source })),
  };
}
