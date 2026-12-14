import type { NextRequest } from "next/server";
import { getScorecard } from "@/server/api/handlers";
import { requestCtx } from "@/server/api/context";

// POST /api/sessions/:id/scorecard -> builds (once) and returns the scorecard after the case ends
export async function POST(_request: NextRequest, ctx: RouteContext<"/api/sessions/[id]/scorecard">) {
  const { id } = await ctx.params;
  return getScorecard(id, await requestCtx());
}
