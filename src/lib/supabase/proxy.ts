import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { needsGuest } from "@/lib/guest";

// Refreshes the Supabase auth token on each request and passes the new cookies on.
// Follows Supabase's Next.js guide: nothing may run between createServerClient and getClaims.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    }
  );

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub && needsGuest(request.nextUrl.pathname)) {
    // No sign-in page: a first-time visitor gets a hidden guest account, kept in a cookie.
    const { error } = await supabase.auth.signInAnonymously();
    if (error) console.error("[livecase] guest sign-in failed", { message: error.message });
  }
  return response;
}
