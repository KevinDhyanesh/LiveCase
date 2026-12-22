import { randomUUID } from "node:crypto";
import type { CaseSeed } from "@/server/cases/schema";
import { CaseIdTakenError, type Draft, type FactoryRepository } from "./types";

/** In-memory factory storage for tests. `published` mirrors the case_seeds table. */
export function createMemoryFactory(): FactoryRepository & { published: Map<string, { seed: CaseSeed; draftId: string }> } {
  const drafts = new Map<string, Draft>();
  const published = new Map<string, { seed: CaseSeed; draftId: string }>();
  const titleOf = (json: string) => {
    try {
      const t = JSON.parse(json)?.title;
      return typeof t === "string" ? t : null;
    } catch {
      return null;
    }
  };
  return {
    published,
    async list() {
      return [...drafts.values()]
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map((d) => ({ id: d.id, caseId: d.caseId, status: d.status, sourceDoc: d.sourceDoc, updatedAt: d.updatedAt, aiAccuracy: d.aiAccuracy, title: titleOf(d.seedJson) }));
    },
    async get(id) {
      const d = drafts.get(id);
      return d ? { ...d } : undefined;
    },
    async create(input) {
      const now = Date.now();
      const d: Draft = { ...input, id: randomUUID(), caseId: null, status: "draft", createdAt: now, updatedAt: now, publishedAt: null };
      drafts.set(d.id, d);
      return { ...d };
    },
    async saveJson(id, seedJson) {
      const d = drafts.get(id);
      if (d) drafts.set(id, { ...d, seedJson, updatedAt: Date.now() });
    },
    async publish(id, seed) {
      const existing = published.get(seed.id);
      if (existing && existing.draftId !== id) throw new CaseIdTakenError(seed.id);
      const d = drafts.get(id)!;
      published.set(seed.id, { seed, draftId: id });
      drafts.set(id, { ...d, caseId: seed.id, status: "published", seedJson: JSON.stringify(seed, null, 2), publishedAt: Date.now(), updatedAt: Date.now() });
    },
  };
}
