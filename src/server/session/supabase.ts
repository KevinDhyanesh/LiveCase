import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getCase } from "@/server/cases";
import type { CheckpointState, Stage } from "@/server/engine/stages";
import type { Scorecard, ScorecardSkill } from "@/server/scorecard/build";
import type { SessionRepository, SessionSummary } from "./types";

// Server-only Supabase client with the secret key. It bypasses Row Level Security,
// so it must never be imported by browser code; ownership is checked in the handlers.
let admin: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (admin) return admin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local");
  admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

type SessionRow = {
  id: string;
  user_id: string;
  case_id: string;
  stage: Stage;
  released: string[];
  checkpoints: CheckpointState[];
  started_at: string;
};

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`[livecase] ${what}: ${error?.message ?? "unknown error"}`);
}

// The saved part of a scorecard is the skills and overall; the rest comes from the case seed.
function rebuildScorecard(caseId: string, row: { overall: number | string; skills: ScorecardSkill[] }): Scorecard | undefined {
  const seed = getCase(caseId);
  if (!seed) return undefined;
  return {
    skills: row.skills,
    overall: Number(row.overall),
    modelAnswer: seed.modelAnswer,
    workedMaths: seed.checkpoints.map((c) => c.workedAnswer),
    sources: seed.exhibits.map((e) => ({ ...e.source })),
  };
}

export function createSupabaseRepository(): SessionRepository {
  return {
    async create(userId, caseId, opening, checkpointIds) {
      const checkpoints = checkpointIds.map((id) => ({ id, attempts: 0, passed: false }));
      const { data, error } = await db()
        .from("case_sessions")
        .insert({ user_id: userId, case_id: caseId, stage: "clarify", released: [], checkpoints })
        .select("id, started_at")
        .single();
      if (error || !data) fail("create session", error);
      const { error: msgError } = await db()
        .from("case_messages")
        .insert({ session_id: data.id, user_id: userId, seq: 0, role: opening.role, text: opening.text });
      if (msgError) fail("save opening message", msgError);
      return {
        id: data.id,
        userId,
        caseId,
        stage: "clarify",
        released: [],
        checkpoints,
        history: [opening],
        startedAt: Date.parse(data.started_at),
        savedMessages: 1,
      };
    },

    async get(id) {
      // Not a UUID: can't exist, and Postgres would reject the query.
      if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
      const { data: row, error } = await db()
        .from("case_sessions")
        .select("id, user_id, case_id, stage, released, checkpoints, started_at")
        .eq("id", id)
        .maybeSingle<SessionRow>();
      if (error) fail("load session", error);
      if (!row) return undefined;

      const [{ data: messages, error: msgError }, { data: score, error: scoreError }] = await Promise.all([
        db().from("case_messages").select("seq, role, text").eq("session_id", id).order("seq"),
        db().from("scores").select("overall, skills").eq("session_id", id).maybeSingle(),
      ]);
      if (msgError) fail("load messages", msgError);
      if (scoreError) fail("load score", scoreError);

      const history = (messages ?? []).map((m) => ({ role: m.role as "user" | "model", text: m.text as string }));
      return {
        id: row.id,
        userId: row.user_id,
        caseId: row.case_id,
        stage: row.stage,
        released: row.released ?? [],
        checkpoints: row.checkpoints,
        history,
        startedAt: Date.parse(row.started_at),
        savedMessages: history.length,
        ...(score ? { scorecard: rebuildScorecard(row.case_id, score as { overall: number; skills: ScorecardSkill[] }) } : {}),
      };
    },

    async save(session) {
      // Messages first (unique on session_id + seq, so a retry can't duplicate them), then the state.
      const unsaved = session.history.slice(session.savedMessages).map((m, i) => ({
        session_id: session.id,
        user_id: session.userId,
        seq: session.savedMessages + i,
        role: m.role,
        text: m.text,
      }));
      if (unsaved.length) {
        const { error } = await db()
          .from("case_messages")
          .upsert(unsaved, { onConflict: "session_id,seq", ignoreDuplicates: true });
        if (error) fail("save messages", error);
      }
      const now = new Date().toISOString();
      const { error } = await db()
        .from("case_sessions")
        .update({
          stage: session.stage,
          released: session.released,
          checkpoints: session.checkpoints,
          updated_at: now,
          ...(session.stage === "done" ? { ended_at: now } : {}),
        })
        .eq("id", session.id)
        .eq("user_id", session.userId);
      if (error) fail("save session", error);
      session.savedMessages = session.history.length;
    },

    async saveScorecard(session, card) {
      const { error } = await db()
        .from("scores")
        .upsert({ session_id: session.id, user_id: session.userId, overall: card.overall, skills: card.skills });
      if (error) fail("save scorecard", error);
      session.scorecard = card;
    },

    async listForUser(userId) {
      const { data, error } = await db()
        .from("case_sessions")
        .select("id, case_id, stage, started_at, scores(overall)")
        .eq("user_id", userId)
        .order("started_at", { ascending: false })
        .limit(50);
      if (error) fail("list sessions", error);
      return (data ?? []).map((r): SessionSummary => {
        const score = Array.isArray(r.scores) ? r.scores[0] : r.scores;
        return {
          id: r.id,
          caseId: r.case_id,
          stage: r.stage as Stage,
          startedAt: Date.parse(r.started_at),
          overall: score?.overall != null ? Number(score.overall) : null,
        };
      });
    },
  };
}
