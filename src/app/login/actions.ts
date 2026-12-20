"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

export type AuthState = { mode?: "signin" | "signup"; error?: string; message?: string };

const Form = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters for your password."),
  next: z.string().optional(),
});


function read(formData: FormData) {
  return Form.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = read(formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    return {
      error: /confirm/i.test(error.message)
        ? "Please confirm your email first: check your inbox for the link."
        : "Wrong email or password.",
    };
  }
  redirect(safeNext(parsed.data.next));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = read(formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const origin = (await headers()).get("origin") ?? "http://localhost:3000";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext(parsed.data.next))}` },
  });
  if (error) return { error: error.message };
  // With email confirmation on, there is no session until the link is clicked.
  if (!data.session) return { message: "Check your email and click the link to confirm your account, then sign in." };
  redirect(safeNext(parsed.data.next));
}

/** One form with two tabs: the hidden `intent` field says which. The result remembers its tab. */
export async function authenticate(prev: AuthState, formData: FormData): Promise<AuthState> {
  const mode = formData.get("intent") === "signup" ? "signup" : "signin";
  const result = await (mode === "signup" ? signUp(prev, formData) : signIn(prev, formData));
  return { ...result, mode };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
