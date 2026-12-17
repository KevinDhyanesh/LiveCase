import type { NextRequest } from "next/server";
import { publishDraft } from "@/server/factory/handlers";
import { factoryCtx } from "@/server/factory/context";

// POST /api/admin/drafts/:id/publish -> make the case playable (admin only)
export async function POST(_request: NextRequest, ctx: RouteContext<"/api/admin/drafts/[id]/publish">) {
  const { id } = await ctx.params;
  return publishDraft(id, await factoryCtx());
}
