import type { NextRequest } from "next/server";
import { getDraft, saveDraft } from "@/server/factory/handlers";
import { factoryCtx } from "@/server/factory/context";

// GET /api/admin/drafts/:id -> the draft and its checks (admin only)
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/admin/drafts/[id]">) {
  const { id } = await ctx.params;
  return getDraft(id, await factoryCtx());
}

// PUT /api/admin/drafts/:id { seedJson } -> save edits and re-check (admin only)
export async function PUT(request: NextRequest, ctx: RouteContext<"/api/admin/drafts/[id]">) {
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  return saveDraft(id, body, await factoryCtx());
}
