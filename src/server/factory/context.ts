import "server-only";
import { getAiProvider } from "@/server/ai";
import { getUser } from "@/lib/supabase/server";
import { createSupabaseFactory } from "./supabase";
import type { FactoryCtx } from "./handlers";

/** The real context for a factory request: Supabase storage, Gemini, and the signed-in user (with admin flag). */
export async function factoryCtx(): Promise<FactoryCtx> {
  const user = await getUser();
  return { factory: createSupabaseFactory(), ai: getAiProvider(), user: user ? { id: user.id, isAdmin: user.isAdmin } : null };
}
