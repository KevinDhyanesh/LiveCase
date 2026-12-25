import "server-only";
import { randomUUID } from "node:crypto";
import type { CaseSeed } from "@/server/cases/schema";
import { SessionConflictError, type Session, type SessionRepository, type SessionSummary } from "./types";

export type { Session, SessionRepository, SessionSummary } from "./types";

/** A fresh, unsaved session object (used by repositories and tests). */
export function newSession(userId: string, seed: CaseSeed, id: string = randomUUID()): Session {
  return {
    id,
    userId,
    caseId: seed.id,
    stage: "clarify",
    released: [],
    checkpoints: seed.checkpoints.map((c) => ({ id: c.id, attempts: 0, passed: false })),
    history: [{ role: "model", text: seed.prompt }],
    startedAt: Date.now(),
    savedMessages: 0,
  };
}

const clone = (s: Session): Session => structuredClone(s);

// In-memory repository: used by tests. Stores copies, so a test only sees what was saved.
export function createMemoryRepository(): SessionRepository & { size(): number } {
  const rows = new Map<string, Session>();
  const scoredAt = new Map<string, number>();
  return {
    size: () => rows.size,
    async create(userId, caseId, opening, checkpointIds) {
      const s: Session = {
        id: randomUUID(),
        userId,
        caseId,
        stage: "clarify",
        released: [],
        checkpoints: checkpointIds.map((id) => ({ id, attempts: 0, passed: false })),
        history: [opening],
        startedAt: Date.now(),
        savedMessages: 1,
      };
      rows.set(s.id, clone(s));
      return s;
    },
    async get(id) {
      const s = rows.get(id);
      return s ? clone(s) : undefined;
    },
    async save(session) {
      // Same rule as the database: refuse if someone else saved since this copy was loaded.
      const current = rows.get(session.id);
      if (!current || current.history.length !== session.savedMessages) throw new SessionConflictError();
      session.savedMessages = session.history.length;
      rows.set(session.id, clone(session));
    },
    async saveScorecard(session, card) {
      session.scorecard = card;
      rows.set(session.id, clone(session));
      scoredAt.set(session.id, Date.now());
    },
    async listScoredForUser(userId) {
      return [...rows.values()]
        .filter((s) => s.userId === userId && s.scorecard)
        .map((s) => ({
          sessionId: s.id,
          caseId: s.caseId,
          scoredAt: scoredAt.get(s.id) ?? s.startedAt,
          overall: s.scorecard!.overall,
          skills: s.scorecard!.skills.map((k) => ({ id: k.id, score: k.score })),
        }));
    },
    async countStartedSince(since) {
      return [...rows.values()].filter((s) => s.startedAt > since).length;
    },
    async listForUser(userId) {
      return [...rows.values()]
        .filter((s) => s.userId === userId)
        .sort((a, b) => b.startedAt - a.startedAt)
        .map(
          (s): SessionSummary => ({
            id: s.id,
            caseId: s.caseId,
            stage: s.stage,
            startedAt: s.startedAt,
            overall: s.scorecard?.overall ?? null,
          })
        );
    },
  };
}
