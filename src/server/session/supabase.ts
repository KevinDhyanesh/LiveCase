import "server-only";
import { adminDb as db } from "@/server/supabase-admin";
import type { CaseCatalog } from "@/server/cases/catalog";
import type { CheckpointState, Stage } from "@/server/engine/stages";
import type { Scorecard, ScorecardSkill } from "@/server/scorecard/build";
import { SessionConflictError, type SessionRepository, type SessionSummary } from "./types";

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
async function rebuildScorecard(cases: CaseCatalog, caseId: string, row: { overall: number | string; skills: ScorecardSkill[] }): Promise<Scorecard | undefined> {
  const seed = await cases.get(caseId);
  if (!seed) return undefined;
  return {
    skills: row.skills,
    overall: Number(row.overall),
    modelAnswer: seed.modelAnswer,
    workedMaths: seed.checkpoints.map((c) => c.workedAnswer),
    sources: seed.exhibits.map((e) => ({ ...e.source })),
  };
}

export function createSupabaseRepository(cases: CaseCatalog): SessionRepository {
  return {
    async create(userId, caseId, opening, checkpointIds) {
      const checkpoints = checkpointIds.map((id) => ({ id, attempts: 0, passed: false }));
      // One transaction: the session row and its opening message are created together or not at all.
      const { data, error } = await db()
        .rpc("livecase_create_session", {
          p_user_id: userId,
          p_case_id: caseId,
          p_checkpoints: checkpoints,
          p_opening_role: opening.role,
          p_opening_text: opening.text,
        })
        .single<{ id: string; started_at: string }>();
      if (error || !data) fail("create session", error);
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
        ...(score ? { scorecard: await rebuildScorecard(cases, row.case_id, score as { overall: number; skills: ScorecardSkill[] }) } : {}),
      };
    },

    async save(session) {
      // One transaction (see the livecase_save_turn migration): new messages + stage + maths + exhibits
      // are saved together, and refused if another request saved this session since it was loaded.
      const { error } = await db().rpc("livecase_save_turn", {
        p_session_id: session.id,
        p_user_id: session.userId,
        p_expected_saved: session.savedMessages,
        p_messages: session.history.slice(session.savedMessages).map((m) => ({ role: m.role, text: m.text })),
        p_stage: session.stage,
        p_released: session.released,
        p_checkpoints: session.checkpoints,
      });
      if (error?.code === "40001") throw new SessionConflictError();
      if (error) fail("save turn", error);
      session.savedMessages = session.history.length;
    },

    async saveScorecard(session, card) {
      const { error } = await db()
        .from("scores")
        .upsert({ session_id: session.id, user_id: session.userId, overall: card.overall, skills: card.skills });
      if (error) fail("save scorecard", error);
      session.scorecard = card;
    },

    async countStartedSince(since) {
      const { count, error } = await db()
        .from("case_sessions")
        .select("id", { count: "exact", head: true })
        .gt("started_at", new Date(since).toISOString());
      if (error) fail("count sessions", error);
      return count ?? 0;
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

    async listScoredForUser(userId) {
      const { data, error } = await db()
        .from("scores")
        .select("session_id, overall, skills, created_at, case_sessions(case_id)")
        .eq("user_id", userId)
        // Newest 500, so "last 5" and the chart's latest points are never cut off.
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) fail("list scores", error);
      return (data ?? []).flatMap((r) => {
        const session = Array.isArray(r.case_sessions) ? r.case_sessions[0] : r.case_sessions;
        if (!session) return [];
        const skills = Array.isArray(r.skills) ? (r.skills as { id: string; score: number }[]) : [];
        return [
          {
            sessionId: r.session_id as string,
            caseId: (session as { case_id: string }).case_id,
            scoredAt: Date.parse(r.created_at as string),
            overall: Number(r.overall),
            skills: skills.map((k) => ({ id: k.id, score: Number(k.score) })),
          },
        ];
      });
    },
  };
}
