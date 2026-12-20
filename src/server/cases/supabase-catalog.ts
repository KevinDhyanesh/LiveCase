import "server-only";
import { adminDb } from "@/server/supabase-admin";
import { getCase, listCases } from "./index";
import { CaseSeedSchema } from "./schema";
import type { CaseCatalog } from "./catalog";

/** Hand-built cases first, then cases published from the factory (stored server-side in case_seeds). */
export function createSupabaseCatalog(): CaseCatalog {
  return {
    async get(id) {
      const inCode = getCase(id);
      if (inCode) return inCode;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) return undefined;
      const { data, error } = await adminDb().from("case_seeds").select("seed").eq("case_id", id).maybeSingle();
      if (error) throw new Error(`[livecase] load case ${id}: ${error.message}`);
      if (!data) return undefined;
      // Re-validate on the way out: a broken row should fail loudly, not mid-case.
      return CaseSeedSchema.parse(data.seed);
    },
    async list() {
      const { data, error } = await adminDb().from("case_seeds").select("case_id, seed");
      if (error) throw new Error(`[livecase] list published cases: ${error.message}`);
      const published = (data ?? []).flatMap((row) => {
        const parsed = CaseSeedSchema.safeParse(row.seed);
        if (!parsed.success) console.error("[livecase] skipping invalid published case", { caseId: row.case_id });
        return parsed.success && !getCase(parsed.data.id) ? [parsed.data] : [];
      });
      return [...listCases(), ...published];
    },
  };
}
