import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Keeps the user's sign-in fresh on every page and API request.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
