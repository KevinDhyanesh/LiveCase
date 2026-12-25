import type { CheckpointState, Stage } from "@/server/engine/stages";
import type { AiMessage } from "@/server/ai/types";
import type { Scorecard } from "@/server/scorecard/build";
import type { ScoredCase } from "@/lib/progress";

export type Session = {
  id: string;
  userId: string;
  caseId: string;
  stage: Stage;
  released: string[];
  checkpoints: CheckpointState[];
  history: AiMessage[];
  startedAt: number;
  /** How many history messages are already stored; save() writes only the rest. */
  savedMessages: number;
  /** Built once after the case ends, then reused. */
  scorecard?: Scorecard;
};

export type SessionSummary = {
  id: string;
  caseId: string;
  stage: Stage;
  startedAt: number;
  overall: number | null;
};

/** The session was saved by another request (e.g. a second tab) since it was loaded. Nothing was written. */
export class SessionConflictError extends Error {
  constructor() {
    super("Session changed since it was loaded");
    this.name = "SessionConflictError";
  }
}

// Where sessions live. Memory for tests, Supabase for the app.
export interface SessionRepository {
  create(userId: string, caseId: string, opening: AiMessage, checkpointIds: string[]): Promise<Session>;
  get(id: string): Promise<Session | undefined>;
  save(session: Session): Promise<void>;
  saveScorecard(session: Session, card: Scorecard): Promise<void>;
  listForUser(userId: string): Promise<SessionSummary[]>;
  /** How many sessions anyone has started since this time (ms), for the site-wide daily cap. */
  countStartedSince(since: number): Promise<number>;
  /** Every scorecard the user has, for the progress dashboard. */
  listScoredForUser(userId: string): Promise<ScoredCase[]>;
}
