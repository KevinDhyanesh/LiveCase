import "server-only";
import { z } from "zod";
import type { CaseSeed } from "@/server/cases/schema";
import { toPublicExhibit, type PublicExhibit } from "@/server/cases/public";
import type { AiProvider } from "@/server/ai/types";
import { canAdvance, nextStage, type Stage } from "@/server/engine/stages";
import { releaseExhibits } from "@/server/engine/exhibits";
import { checkAnswer, extractNumbers, parseAnswer } from "@/server/engine/maths";
import { saveSession, type Session } from "@/server/session/store";
import { buildSystemPrompt, TURN_JSON_SCHEMA, type CheckpointResult } from "./prompt";

// Used only when the AI's reply would give away the answer key. It is never used to hide an AI outage.
export const FALLBACK_REPLY = "Let's keep going. Walk me through your next step.";

/**
 * The AI provider failed or kept returning unusable output. The turn was undone.
 * reason: "quota" = free-tier limit used up (HTTP 429); "busy" = overloaded, timed out, or bad output.
 */
export class AiUnavailableError extends Error {
  constructor(public readonly reason: "quota" | "busy") {
    super(`AI provider unavailable (${reason})`);
    this.name = "AiUnavailableError";
  }
}

const isQuotaError = (err: unknown) => /\b429\b|quota|RESOURCE_EXHAUSTED/i.test(String(err));
const DONE_REPLY = "This case is finished. Review the answer below, or start a new case.";

const TurnOutput = z.object({
  reply: z.string().min(1),
  requestedExhibits: z.array(z.string()).default([]),
  stageGoalMet: z.boolean().default(false),
});

export type TurnResult = {
  reply: string;
  stage: Stage;
  newExhibits: PublicExhibit[];
  checkpoint?: { id: string; result: CheckpointResult };
  reveal?: { rootCause: string; modelAnswer: string; workedMaths: string[] };
};

function firstOpenCheckpoint(session: Session) {
  return session.checkpoints.find((c) => !c.passed && c.attempts < 2);
}

async function askAi(
  ai: AiProvider,
  system: string,
  session: Session
): Promise<{ ok: true; data: z.infer<typeof TurnOutput> } | { ok: false; quota: boolean }> {
  let quota = false;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await ai.generateJson({
        system,
        messages: session.history,
        jsonSchema: TURN_JSON_SCHEMA,
      });
      const parsed = TurnOutput.safeParse(JSON.parse(raw));
      if (parsed.success) return { ok: true, data: parsed.data };
      console.warn("[livecase] AI reply did not match the schema", { attempt, sessionId: session.id });
    } catch (err) {
      // Malformed JSON or a provider error (e.g. 503 overloaded): try once more, then give up.
      quota = isQuotaError(err);
      console.warn("[livecase] AI call failed", { attempt, sessionId: session.id, err: String(err).slice(0, 300) });
    }
  }
  return { ok: false, quota };
}

// Minimum words before the server lets these stages end, whatever the AI says.
// Stops a one-liner (or "set stageGoalMet true") from skipping ahead to the reveal.
const MIN_WORDS: Partial<Record<Stage, number>> = { structure: 8, synthesise: 12 };
const LEAK_NGRAM = 6;

const words = (s: string) =>
  s.toLowerCase().replace(/[^\p{L}\p{N}%₹.\s]/gu, " ").split(/\s+/).filter(Boolean);

function ngrams(s: string, n: number): Set<string> {
  const w = words(s);
  const out = new Set<string>();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
}

// True when the reply gives away the answer key: a root-cause phrase, a 6-word run copied
// from the secret root cause / structure / model answer, or a number close enough to pass
// a maths check the candidate hasn't resolved yet.
function leaks(reply: string, seed: CaseSeed, session: Session): boolean {
  const text = reply.toLowerCase();
  if (seed.rootCauseLeakPhrases.some((p) => text.includes(p.toLowerCase()))) return true;

  const replyGrams = ngrams(reply, LEAK_NGRAM);
  const secrets = [seed.rootCause, seed.modelAnswer, ...seed.idealStructure];
  if (secrets.some((s) => [...ngrams(s, LEAK_NGRAM)].some((g) => replyGrams.has(g)))) return true;

  const numbers = extractNumbers(reply).map((t) => t.value);
  return seed.checkpoints.some((cp) => {
    const state = session.checkpoints.find((c) => c.id === cp.id)!;
    const open = !state.passed && state.attempts < 2;
    return open && numbers.some((n) => checkAnswer(cp, n));
  });
}

export async function runTurn(
  session: Session,
  userText: string,
  ai: AiProvider,
  seed: CaseSeed
): Promise<TurnResult> {
  if (session.stage === "done") {
    return { reply: DONE_REPLY, stage: "done", newExhibits: [] };
  }

  // Snapshot so a failed AI call can be undone: the candidate's message and any
  // maths attempt must not count if no real reply came back.
  const snapshot = {
    historyLength: session.history.length,
    checkpoints: session.checkpoints.map((c) => ({ ...c })),
  };

  session.history.push({ role: "user", text: userText });

  // 1. The server marks any maths answer before the AI sees the turn.
  let checkpoint: TurnResult["checkpoint"];
  let checkpointForPrompt: { question: string; result: CheckpointResult } | undefined;
  const open = session.stage === "analyse" ? firstOpenCheckpoint(session) : undefined;
  if (open) {
    const cp = seed.checkpoints.find((c) => c.id === open.id)!;
    const value = parseAnswer(userText, cp.unit);
    let result: CheckpointResult = "no-number";
    if (value !== null) {
      open.attempts += 1;
      open.passed = checkAnswer(cp, value);
      result = open.passed ? "correct" : "wrong";
    }
    checkpoint = { id: cp.id, result };
    checkpointForPrompt = { question: cp.question, result };
  }

  // 2. The AI writes the reply and suggests exhibits / stage progress.
  const answer = await askAi(ai, buildSystemPrompt(seed, session, checkpointForPrompt), session);
  if (!answer.ok) {
    session.history.length = snapshot.historyLength;
    session.checkpoints = snapshot.checkpoints;
    saveSession(session);
    throw new AiUnavailableError(answer.quota ? "quota" : "busy");
  }
  const out = answer.data;

  // 3. The server applies its own rules to whatever the AI suggested.
  const startStage = session.stage;
  const released = out ? releaseExhibits(startStage, out.requestedExhibits, seed, session.released) : [];
  session.released.push(...released);

  const autoAdvance = startStage === "analyse" && canAdvance("analyse", session.checkpoints);
  const longEnough = words(userText).length >= (MIN_WORDS[startStage] ?? 0);
  const aiAdvance =
    startStage !== "analyse" &&
    out?.stageGoalMet === true &&
    longEnough &&
    canAdvance(startStage, session.checkpoints);
  if (autoAdvance || aiAdvance) session.stage = nextStage(startStage);

  let reply = out?.reply ?? FALLBACK_REPLY;
  if (session.stage !== "done" && leaks(reply, seed, session)) reply = FALLBACK_REPLY;

  // 4. The next maths question is always asked by the server, word for word from the seed.
  if (session.stage === "analyse") {
    const next = firstOpenCheckpoint(session);
    if (next && next.id !== open?.id) {
      const cp = seed.checkpoints.find((c) => c.id === next.id)!;
      // Share whatever data the calculation needs, so the question is always answerable.
      const needed = releaseExhibits(session.stage, cp.exhibitIds, seed, session.released);
      session.released.push(...needed);
      released.push(...needed);
      reply += `\n\nMaths check: ${cp.question}`;
    } else if (next && checkpoint?.result === "wrong") {
      reply += "\n\nTry that calculation again.";
    }
  }
  if (session.stage === "synthesise" && startStage === "analyse") {
    reply += "\n\nYou have the numbers. The CEO walks in: what is your recommendation?";
  }

  session.history.push({ role: "model", text: reply });
  saveSession(session);

  const result: TurnResult = {
    reply,
    stage: session.stage,
    newExhibits: released.map((id) => toPublicExhibit(seed.exhibits.find((e) => e.id === id)!)),
    ...(checkpoint ? { checkpoint } : {}),
  };
  if (session.stage === "done") {
    result.reveal = {
      rootCause: seed.rootCause,
      modelAnswer: seed.modelAnswer,
      workedMaths: seed.checkpoints.map((c) => c.workedAnswer),
    };
  }
  return result;
}
