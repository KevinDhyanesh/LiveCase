import "server-only";
import { z } from "zod";
import { getCase } from "@/server/cases";
import { toPublicCase } from "@/server/cases/public";
import type { AiProvider } from "@/server/ai/types";
import { createSession, getSession } from "@/server/session/store";
import { runTurn } from "@/server/interviewer/turn";

export const MAX_MESSAGE_CHARS = 2000;

const StartBody = z.object({ caseId: z.string().min(1) });
const MessageBody = z.object({ text: z.string() });

const error = (status: number, message: string) =>
  Response.json({ error: message }, { status });

// Sessions currently handling a turn: a second message waits for the first to finish.
// On globalThis, like the session store, so dev hot reload doesn't reset it.
const g = globalThis as unknown as { __livecaseBusy?: Set<string> };
const busy = (g.__livecaseBusy ??= new Set<string>());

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
    return error(503, "The AI interviewer is not set up. Add GEMINI_API_KEY to .env.local and restart.");
  if (busy.has(sessionId)) return error(409, "Still replying to your last message.");

  busy.add(sessionId);
  try {
    return Response.json(await runTurn(session, text, ai, seed));
  } catch (err) {
    console.error("[livecase] turn failed", { sessionId, err });
    return error(500, "Something went wrong. Please try that message again.");
  } finally {
    busy.delete(sessionId);
  }
}
