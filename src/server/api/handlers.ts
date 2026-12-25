import "server-only";
import { z } from "zod";
import type { CaseCatalog } from "@/server/cases/catalog";
import { toPickerCase, toPublicCase, toPublicExhibit } from "@/server/cases/public";
import type { PickerCase } from "@/lib/picker";
import { buildProgress } from "@/lib/progress";
import type { CaseSeed } from "@/server/cases/schema";
import type { AiProvider } from "@/server/ai/types";
import { AiUnavailableError } from "@/server/ai/errors";
import { SessionConflictError, type Session, type SessionRepository } from "@/server/session/types";
import { runTurn } from "@/server/interviewer/turn";
import { buildScorecard } from "@/server/scorecard/build";

export const MAX_MESSAGE_CHARS = 2000;
/** Caps that stop one account from spending the shared Gemini quota. A real case uses about 15 to 25 messages. */
export const MAX_SESSIONS_PER_DAY = 15;
export const MAX_TURNS_PER_SESSION = 60;
/** Guests need no account, so someone could make many; this caps the whole site's AI use per day. */
export const MAX_SITE_SESSIONS_PER_DAY = 300;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Everything a handler needs: where sessions live, the AI, and who is signed in (null = signed out). */
export type Ctx = { repo: SessionRepository; cases: CaseCatalog; ai: AiProvider | null; userId: string | null };

const StartBody = z.object({ caseId: z.string().min(1) });
const MessageBody = z.object({ text: z.string() });

const error = (status: number, message: string) => Response.json({ error: message }, { status });

const SIGNED_OUT = "Your browser session was lost. Reload the page and try again.";
const NOT_FOUND = "This case session wasn't found. Please start a new case.";
const NO_AI = "The AI interviewer is not set up. Add GEMINI_API_KEY to .env.local and restart.";

// Sessions currently handling a request, so a second click waits for the first.
// On globalThis so dev hot reload doesn't reset it.
const g = globalThis as unknown as { __livecaseBusy?: Set<string> };
const busy = (g.__livecaseBusy ??= new Set<string>());

function aiUnavailable(err: AiUnavailableError, note: string): Response {
  return error(
    503,
    err.reason === "quota"
      ? `The AI didn't answer: your free Gemini limit for this model is used up. ${note} Wait a minute and try again, or set GEMINI_MODEL in .env.local to another model and restart.`
      : `The AI didn't answer (Google's Gemini service is busy or slow right now). ${note} Wait a few seconds and try again.`
  );
}

// Loads a session only for its owner. Someone else's session looks exactly like a missing one.
async function loadOwned(
  ctx: Ctx,
  sessionId: string
): Promise<{ session: Session; seed: CaseSeed } | Response> {
  if (!ctx.userId) return error(401, SIGNED_OUT);
  const session = await ctx.repo.get(sessionId).catch(() => undefined);
  if (!session || session.userId !== ctx.userId) return error(404, NOT_FOUND);
  const seed = await ctx.cases.get(session.caseId);
  if (!seed) return error(404, NOT_FOUND);
  return { session, seed };
}

function revealFor(session: Session, seed: CaseSeed) {
  if (session.stage !== "done") return undefined;
  return {
    rootCause: seed.rootCause,
    modelAnswer: seed.modelAnswer,
    workedMaths: seed.checkpoints.map((c) => c.workedAnswer),
  };
}

export async function startSession(body: unknown, ctx: Ctx): Promise<Response> {
  if (!ctx.userId) return error(401, SIGNED_OUT);
  const parsed = StartBody.safeParse(body);
  if (!parsed.success) return error(400, "Send { caseId }.");
  const seed = await ctx.cases.get(parsed.data.caseId);
  if (!seed) return error(404, "That case does not exist.");
  try {
    const since = Date.now() - DAY_MS;
    const today = (await ctx.repo.listForUser(ctx.userId)).filter((s) => s.startedAt > since).length;
    if (today >= MAX_SESSIONS_PER_DAY)
      return error(429, `You've started ${MAX_SESSIONS_PER_DAY} cases in the last 24 hours, which is the daily limit. Finish a saved case from your history, or come back tomorrow.`);
    if ((await ctx.repo.countStartedSince(since)) >= MAX_SITE_SESSIONS_PER_DAY)
      return error(429, "LiveCase is very busy today and has hit its daily limit of new cases. Finish a saved case from your history, or come back tomorrow.");
    const session = await ctx.repo.create(
      ctx.userId,
      seed.id,
      { role: "model", text: seed.prompt },
      seed.checkpoints.map((c) => c.id)
    );
    return Response.json(
      { sessionId: session.id, case: toPublicCase(seed), stage: session.stage, opening: seed.prompt },
      { status: 201 }
    );
  } catch (err) {
    console.error("[livecase] could not create session", { err });
    return error(500, "Could not start the case. Please try again.");
  }
}

/** Everything the case room needs to resume a saved case. The answer key appears only once done. */
export async function getSessionState(sessionId: string, ctx: Ctx): Promise<Response> {
  const loaded = await loadOwned(ctx, sessionId);
  if (loaded instanceof Response) return loaded;
  const { session, seed } = loaded;
  return Response.json({
    sessionId: session.id,
    case: toPublicCase(seed),
    stage: session.stage,
    startedAt: session.startedAt,
    messages: session.history.map((m) => ({
      role: m.role === "user" ? "candidate" : "interviewer",
      text: m.text,
    })),
    exhibits: session.released.map((id) => toPublicExhibit(seed.exhibits.find((e) => e.id === id)!)),
    reveal: revealFor(session, seed),
  });
}

export async function postMessage(sessionId: string, body: unknown, ctx: Ctx): Promise<Response> {
  if (!ctx.userId) return error(401, SIGNED_OUT);
  const parsed = MessageBody.safeParse(body);
  if (!parsed.success) return error(400, "Send { text }.");
  const text = parsed.data.text.trim();
  if (!text) return error(400, "Type a message first.");
  if (text.length > MAX_MESSAGE_CHARS) return error(400, `Keep messages under ${MAX_MESSAGE_CHARS} characters.`);

  const loaded = await loadOwned(ctx, sessionId);
  if (loaded instanceof Response) return loaded;
  const { session, seed } = loaded;
  if (!ctx.ai) return error(503, NO_AI);
  if (session.history.filter((m) => m.role === "user").length >= MAX_TURNS_PER_SESSION)
    return error(429, `This case has reached its limit of ${MAX_TURNS_PER_SESSION} messages. Wrap up with your recommendation, or start a new case.`);
  if (busy.has(sessionId)) return error(409, "Still replying to your last message.");

  busy.add(sessionId);
  try {
    const result = await runTurn(session, text, ctx.ai, seed);
    await ctx.repo.save(session);
    return Response.json(result);
  } catch (err) {
    if (err instanceof AiUnavailableError) return aiUnavailable(err, "Your message wasn't counted.");
    if (err instanceof SessionConflictError)
      return error(409, "This case was updated in another tab. Reload the page to see the latest, then send your message again.");
    console.error("[livecase] turn failed", { sessionId, err });
    return error(500, "Something went wrong. Please try that message again.");
  } finally {
    busy.delete(sessionId);
  }
}

export async function getScorecard(sessionId: string, ctx: Ctx): Promise<Response> {
  const loaded = await loadOwned(ctx, sessionId);
  if (loaded instanceof Response) return loaded;
  const { session, seed } = loaded;
  if (session.scorecard) return Response.json(session.scorecard);
  if (session.stage !== "done") return error(409, "Finish the case first to see your scorecard.");
  if (!ctx.ai) return error(503, NO_AI);

  const key = `${sessionId}:scorecard`;
  if (busy.has(key)) return error(409, "Your scorecard is still being written.");
  busy.add(key);
  try {
    const card = await buildScorecard(seed, session, ctx.ai);
    await ctx.repo.saveScorecard(session, card);
    return Response.json(card);
  } catch (err) {
    if (err instanceof AiUnavailableError) return aiUnavailable(err, "Your case result is safe.");
    console.error("[livecase] scorecard failed", { sessionId, err });
    return error(500, "Something went wrong writing your scorecard. Please try again.");
  } finally {
    busy.delete(key);
  }
}

export type ShareCard = {
  caseTitle: string;
  company: string;
  overall: number;
  skills: { label: string; score: number }[];
};

/**
 * What the shareable scorecard image shows: scores and the case name only. No quotes, feedback or answers,
 * so the image is safe to post. Only the owner can make it.
 */
export async function getShareCard(sessionId: string, ctx: Ctx): Promise<ShareCard | Response> {
  const loaded = await loadOwned(ctx, sessionId);
  if (loaded instanceof Response) return loaded;
  const { session, seed } = loaded;
  if (!session.scorecard) return error(409, "Finish the case and open your scorecard first.");
  return {
    caseTitle: seed.title,
    company: seed.company,
    overall: session.scorecard.overall,
    skills: session.scorecard.skills.map((s) => ({ label: s.label, score: s.score })),
  };
}

/** Public picker data for every playable case (no prompts, exhibits or answers). */
export async function listPickerCases(ctx: Pick<Ctx, "cases">): Promise<PickerCase[]> {
  return (await ctx.cases.list()).map(toPickerCase);
}

/** The signed-in user's progress: score history, skill averages, weakest skill and next drill. */
export async function getProgress(ctx: Ctx): Promise<Response> {
  if (!ctx.userId) return error(401, SIGNED_OUT);
  try {
    const [scored, catalog] = await Promise.all([ctx.repo.listScoredForUser(ctx.userId), listPickerCases(ctx)]);
    const progress = buildProgress(scored, catalog);
    const byId = new Map(catalog.map((c) => [c.id, c]));
    return Response.json({
      ...progress,
      history: progress.history.map((h) => ({ ...h, caseTitle: byId.get(h.caseId)?.title ?? h.caseId, company: byId.get(h.caseId)?.company ?? "" })),
      nextDrill: progress.nextDrill ? { ...progress.nextDrill, case: byId.get(progress.nextDrill.caseId) } : null,
    });
  } catch (err) {
    console.error("[livecase] progress failed", { err });
    return error(500, "Could not load your progress. Please try again.");
  }
}

export async function listHistory(ctx: Ctx): Promise<Response> {
  if (!ctx.userId) return error(401, SIGNED_OUT);
  try {
    const rows = await ctx.repo.listForUser(ctx.userId);
    return Response.json({
      sessions: await Promise.all(rows.map(async (r) => ({ ...r, caseTitle: (await ctx.cases.get(r.caseId))?.title ?? r.caseId }))),
    });
  } catch (err) {
    console.error("[livecase] history failed", { err });
    return error(500, "Could not load your history. Please try again.");
  }
}
