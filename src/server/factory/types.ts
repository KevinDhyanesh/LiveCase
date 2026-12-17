import type { CaseSeed } from "@/server/cases/schema";

export type DraftStatus = "draft" | "published";

export type Draft = {
  id: string;
  /** The case id once published (also the URL slug). */
  caseId: string | null;
  status: DraftStatus;
  /** The editable seed, as JSON text: it may be invalid while the admin is editing. */
  seedJson: string;
  sourceDoc: string;
  sourceUrl: string;
  sourceText: string;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
  publishedAt: number | null;
};

export type DraftSummary = Pick<Draft, "id" | "caseId" | "status" | "sourceDoc" | "updatedAt"> & { title: string | null };

export type NewDraft = Pick<Draft, "seedJson" | "sourceDoc" | "sourceUrl" | "sourceText" | "createdBy">;

/** A published case already uses this id (from another draft). Nothing was written. */
export class CaseIdTakenError extends Error {
  constructor(public readonly caseId: string) {
    super(`Case id ${caseId} is already published`);
    this.name = "CaseIdTakenError";
  }
}

export interface FactoryRepository {
  list(): Promise<DraftSummary[]>;
  get(id: string): Promise<Draft | undefined>;
  create(input: NewDraft): Promise<Draft>;
  saveJson(id: string, seedJson: string): Promise<void>;
  /** In one step: add/update the case in the catalog, store its seed, mark the draft published. */
  publish(id: string, seed: CaseSeed): Promise<void>;
}
