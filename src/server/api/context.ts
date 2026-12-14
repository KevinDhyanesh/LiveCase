import "server-only";
import { getAiProvider } from "@/server/ai";
import { createSupabaseRepository } from "@/server/session/supabase";
import { getUser } from "@/lib/supabase/server";
import type { Ctx } from "./handlers";

/** The real context for a request: Supabase storage, Gemini, and the signed-in user. */
export async function requestCtx(): Promise<Ctx> {
  const user = await getUser();
  return { repo: createSupabaseRepository(), ai: getAiProvider(), userId: user?.id ?? null };
}
