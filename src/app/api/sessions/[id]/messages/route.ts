import type { NextRequest } from "next/server";
import { postMessage } from "@/server/api/handlers";
import { requestCtx } from "@/server/api/context";

// POST /api/sessions/:id/messages  { text } -> one interviewer turn
export async function POST(request: NextRequest, ctx: RouteContext<"/api/sessions/[id]/messages">) {
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  return postMessage(id, body, await requestCtx());
}
