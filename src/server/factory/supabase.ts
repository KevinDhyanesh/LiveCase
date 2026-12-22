import "server-only";
import { adminDb } from "@/server/supabase-admin";
import { CaseIdTakenError, type Draft, type DraftStatus, type FactoryRepository } from "./types";
import type { DraftAccuracy } from "./accuracy";

type Row = {
  id: string;
  case_id: string | null;
  status: DraftStatus;
  seed_json: string;
  source_doc: string;
  source_url: string;
  source_text: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  ai_accuracy: DraftAccuracy | null;
};

const toDraft = (r: Row): Draft => ({
  id: r.id,
  caseId: r.case_id,
  status: r.status,
  seedJson: r.seed_json,
  sourceDoc: r.source_doc,
  sourceUrl: r.source_url,
  sourceText: r.source_text,
  createdBy: r.created_by,
  createdAt: Date.parse(r.created_at),
  updatedAt: Date.parse(r.updated_at),
  publishedAt: r.published_at ? Date.parse(r.published_at) : null,
  aiAccuracy: r.ai_accuracy ?? null,
});

const fail = (what: string, error: { message: string } | null): never => {
  throw new Error(`[livecase] ${what}: ${error?.message ?? "unknown error"}`);
};

const isUuid = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

function titleOf(json: string): string | null {
  try {
    const t = JSON.parse(json)?.title;
    return typeof t === "string" ? t : null;
  } catch {
    return null;
  }
}

export function createSupabaseFactory(): FactoryRepository {
  return {
    async list() {
      const { data, error } = await adminDb()
        .from("case_drafts")
        .select("id, case_id, status, source_doc, updated_at, seed_json, ai_accuracy")
        .order("updated_at", { ascending: false })
        .limit(100);
      if (error) fail("list drafts", error);
      return (data ?? []).map((r) => ({
        id: r.id,
        caseId: r.case_id,
        status: r.status as DraftStatus,
        sourceDoc: r.source_doc,
        updatedAt: Date.parse(r.updated_at),
        title: titleOf(r.seed_json),
        aiAccuracy: (r.ai_accuracy as DraftAccuracy | null) ?? null,
      }));
    },

    async get(id) {
      if (!isUuid(id)) return undefined;
      const { data, error } = await adminDb().from("case_drafts").select("*").eq("id", id).maybeSingle<Row>();
      if (error) fail("load draft", error);
      return data ? toDraft(data) : undefined;
    },

    async create(input) {
      const { data, error } = await adminDb()
        .from("case_drafts")
        .insert({
          seed_json: input.seedJson,
          source_doc: input.sourceDoc,
          source_url: input.sourceUrl,
          source_text: input.sourceText,
          created_by: input.createdBy,
          ai_accuracy: input.aiAccuracy,
        })
        .select("*")
        .single<Row>();
      if (error || !data) return fail("create draft", error);
      return toDraft(data);
    },

    async saveJson(id, seedJson) {
      const { error } = await adminDb()
        .from("case_drafts")
        .update({ seed_json: seedJson, updated_at: new Date().toISOString() })
        .eq("id", id)
        .eq("status", "draft");
      if (error) fail("save draft", error);
    },

    async publish(id, seed) {
      const { error } = await adminDb().rpc("livecase_publish_case", {
        p_draft_id: id,
        p_case_id: seed.id,
        p_title: seed.title,
        p_company: seed.company,
        p_case_type: seed.caseType,
        p_seed: seed,
      });
      if (error?.code === "23505") throw new CaseIdTakenError(seed.id);
      if (error) fail("publish case", error);
    },
  };
}
