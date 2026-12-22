import { getUser } from "@/lib/supabase/server";
import { extractReport } from "@/server/factory/pdf";

// POST /api/admin/extract-pdf (multipart, field "file") -> { text, pages, truncated }: page-marked text for the factory (admin only)
export async function POST(request: Request) {
  const user = await getUser();
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  return extractReport(file instanceof File ? file : null, user ? { id: user.id, isAdmin: user.isAdmin } : null);
}
