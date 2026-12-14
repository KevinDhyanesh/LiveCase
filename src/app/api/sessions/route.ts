import { startSession } from "@/server/api/handlers";
import { requestCtx } from "@/server/api/context";

// POST /api/sessions  { caseId } -> starts and saves a case for the signed-in user
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  return startSession(body, await requestCtx());
}
