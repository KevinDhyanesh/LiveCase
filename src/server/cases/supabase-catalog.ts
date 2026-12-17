import "server-only";
import { adminDb } from "@/server/supabase-admin";
import { getCase } from "./index";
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
  };
}
