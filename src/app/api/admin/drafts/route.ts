import { createDraft, listDrafts } from "@/server/factory/handlers";
import { factoryCtx } from "@/server/factory/context";

// GET /api/admin/drafts -> all drafts (admin only)
export async function GET() {
  return listDrafts(await factoryCtx());
}

// POST /api/admin/drafts { sourceDoc, sourceUrl, sourceText } -> AI drafts a case (admin only)
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  return createDraft(body, await factoryCtx());
}
