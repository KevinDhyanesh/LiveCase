import "server-only";
import { getAiProvider } from "@/server/ai";
import { createSupabaseRepository } from "@/server/session/supabase";
import { createSupabaseCatalog } from "@/server/cases/supabase-catalog";
import { getUser } from "@/lib/supabase/server";
import type { Ctx } from "./handlers";

/** The real context for a request: Supabase storage and catalog, Gemini, and the signed-in user. */
export async function requestCtx(userId?: string | null): Promise<Ctx> {
  const cases = createSupabaseCatalog();
  const id = userId === undefined ? ((await getUser())?.id ?? null) : userId;
  return { repo: createSupabaseRepository(cases), cases, ai: getAiProvider(), userId: id };
}
