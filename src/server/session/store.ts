import "server-only";
import { randomUUID } from "node:crypto";
import type { CaseSeed } from "@/server/cases/schema";
import type { CheckpointState, Stage } from "@/server/engine/stages";
import type { AiMessage } from "@/server/ai/types";
import type { Scorecard } from "@/server/scorecard/build";

export type Session = {
  id: string;
  caseId: string;
  stage: Stage;
  released: string[];
  checkpoints: CheckpointState[];
  history: AiMessage[];
  startedAt: number;
  /** Built once after the case ends, then reused. */
  scorecard?: Scorecard;
};

// In-memory only for now: sessions vanish when the server restarts.
// Kept on globalThis so Next.js hot reload in dev doesn't wipe them. Supabase replaces this in Batch 3.
const g = globalThis as unknown as { __livecaseSessions?: Map<string, Session> };
const sessions = (g.__livecaseSessions ??= new Map<string, Session>());

export function createSession(seed: CaseSeed): Session {
  const session: Session = {
    id: randomUUID(),
    caseId: seed.id,
    stage: "clarify",
    released: [],
    checkpoints: seed.checkpoints.map((c) => ({ id: c.id, attempts: 0, passed: false })),
    history: [{ role: "model", text: seed.prompt }],
    startedAt: Date.now(),
  };
  sessions.set(session.id, session);
  return session;
}

export function getSession(id: string): Session | undefined {
  return sessions.get(id);
}

export function saveSession(session: Session): void {
  sessions.set(session.id, session);
}

export function resetSessions(): void {
  sessions.clear();
}
