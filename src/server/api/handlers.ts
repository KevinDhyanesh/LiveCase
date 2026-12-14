import "server-only";
import { z } from "zod";
import { getCase } from "@/server/cases";
import { toPublicCase } from "@/server/cases/public";
import type { AiProvider } from "@/server/ai/types";
import { createSession, getSession, saveSession } from "@/server/session/store";
import { runTurn } from "@/server/interviewer/turn";
import { AiUnavailableError } from "@/server/ai/errors";
import { buildScorecard } from "@/server/scorecard/build";

export const MAX_MESSAGE_CHARS = 2000;

const StartBody = z.object({ caseId: z.string().min(1) });
const MessageBody = z.object({ text: z.string() });

const error = (status: number, message: string) =>
  Response.json({ error: message }, { status });

// Sessions currently handling a turn: a second message waits for the first to finish.
// On globalThis, like the session store, so dev hot reload doesn't reset it.
const g = globalThis as unknown as { __livecaseBusy?: Set<string> };
const busy = (g.__livecaseBusy ??= new Set<string>());

const NO_AI = "The AI interviewer is not set up. Add GEMINI_API_KEY to .env.local and restart.";

function aiUnavailable(err: AiUnavailableError, note: string): Response {
  return error(
    503,
    err.reason === "quota"
      ? `The AI didn't answer: your free Gemini limit for this model is used up. ${note} Wait a minute and try again, or set GEMINI_MODEL in .env.local to another model and restart.`
      : `The AI didn't answer (Google's Gemini service is busy or slow right now). ${note} Wait a few seconds and try again.`
  );
}

export async function getScorecard(sessionId: string, ai: AiProvider | null): Promise<Response> {
  const session = getSession(sessionId);
  if (!session) return error(404, "This case session has expired (the server restarted). Please start a new case.");
  if (session.scorecard) return Response.json(session.scorecard);
  if (session.stage !== "done") return error(409, "Finish the case first to see your scorecard.");
  const seed = getCase(session.caseId);
  if (!seed) return error(404, "That case no longer exists.");
  if (!ai) return error(503, NO_AI);

  const key = `${sessionId}:scorecard`;
  if (busy.has(key)) return error(409, "Your scorecard is still being written.");
  busy.add(key);
  try {
    session.scorecard = await buildScorecard(seed, session, ai);
    saveSession(session);
    return Response.json(session.scorecard);
  } catch (err) {
    if (err instanceof AiUnavailableError) return aiUnavailable(err, "Your case result is safe.");
    console.error("[livecase] scorecard failed", { sessionId, err });
    return error(500, "Something went wrong writing your scorecard. Please try again.");
  } finally {
    busy.delete(key);
  }
}

export function startSession(body: unknown): Response {
  const parsed = StartBody.safeParse(body);
  if (!parsed.success) return error(400, "Send { caseId }.");
  const seed = getCase(parsed.data.caseId);
  if (!seed) return error(404, "That case does not exist.");
  const session = createSession(seed);
  return Response.json(
    { sessionId: session.id, case: toPublicCase(seed), stage: session.stage, opening: seed.prompt },
    { status: 201 }
  );
}

export async function postMessage(
  sessionId: string,
  body: unknown,
  ai: AiProvider | null
): Promise<Response> {
  const parsed = MessageBody.safeParse(body);
  if (!parsed.success) return error(400, "Send { text }.");
  const text = parsed.data.text.trim();
  if (!text) return error(400, "Type a message first.");
  if (text.length > MAX_MESSAGE_CHARS)
    return error(400, `Keep messages under ${MAX_MESSAGE_CHARS} characters.`);

  const session = getSession(sessionId);
  if (!session)
    return error(404, "This case session has expired (the server restarted). Please start a new case.");
  const seed = getCase(session.caseId);
  if (!seed) return error(404, "That case no longer exists. Please start a new case.");
  if (!ai)
    return error(503, NO_AI);
  if (busy.has(sessionId)) return error(409, "Still replying to your last message.");

  busy.add(sessionId);
  try {
    return Response.json(await runTurn(session, text, ai, seed));
  } catch (err) {
    if (err instanceof AiUnavailableError) return aiUnavailable(err, "Your message wasn't counted.");
    console.error("[livecase] turn failed", { sessionId, err });
    return error(500, "Something went wrong. Please try that message again.");
  } finally {
    busy.delete(sessionId);
  }
}
