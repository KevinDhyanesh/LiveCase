import type { NextRequest } from "next/server";
import { getSessionState } from "@/server/api/handlers";
import { requestCtx } from "@/server/api/context";

// GET /api/sessions/:id -> the saved case, to resume it in the case room
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/sessions/[id]">) {
  const { id } = await ctx.params;
  return getSessionState(id, await requestCtx());
}
