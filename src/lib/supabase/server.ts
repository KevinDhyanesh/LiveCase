import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";

// Supabase client for Server Components, Server Actions and Route Handlers,
// acting as the signed-in user (publishable key + their auth cookies).
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a Server Component: safe to ignore, proxy.ts refreshes sessions.
          }
        },
      },
    }
  );
}

/**
 * The signed-in user, verified from the auth token; null when signed out.
 * isAdmin comes from app_metadata (set only by SQL on the server), never user_metadata, which users can edit.
 */
export async function getUser(): Promise<{ id: string; email: string | null; isAdmin: boolean } | null> {
  // Checking the sign-in reads the clock (token expiry). io() tells Next.js this happens per request,
  // not while prerendering; without it pages show a "Blocking Route ... Date.now()" error.
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  const appMeta = (data.claims.app_metadata ?? {}) as { role?: unknown };
  return {
    id: data.claims.sub,
    email: (data.claims.email as string | undefined) ?? null,
    isAdmin: appMeta.role === "admin",
  };
}
