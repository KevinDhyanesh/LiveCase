import { startSession } from "@/server/api/handlers";

// POST /api/sessions  { caseId } -> starts a case
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  return startSession(body);
}
