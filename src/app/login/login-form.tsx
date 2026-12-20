"use client";

import { useActionState, useState } from "react";
import { cn } from "@/lib/utils";
import { authenticate, type AuthState } from "./actions";

const input =
  "h-12 w-full border-0 border-b border-ink bg-transparent px-0 text-lg outline-none transition-colors focus-visible:border-b-2 focus-visible:border-ember";

type Mode = "signin" | "signup";

export function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<Mode>("signin");
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});
  // Only show the result of the last submit if it came from the tab that's open now.
  const shown = state.mode === mode ? state : {};

  return (
    <div className="mt-8">
      <div role="group" aria-label="Sign in or create an account" className="grid grid-cols-2 text-sm">
        {(["signin", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={cn(
              "min-h-11 border-b font-medium transition-colors duration-200",
              mode === m ? "border-ink bg-ink text-paper" : "border-border text-muted-foreground hover:border-ink hover:text-foreground"
            )}
          >
            {m === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <form action={action} className="mt-6 space-y-4">
        <input type="hidden" name="intent" value={mode} />
        {next && <input type="hidden" name="next" value={next} />}
        <label className="block text-sm">
          <span className="label block text-muted-foreground">Email</span>
          <input className={input} name="email" type="email" autoComplete="email" required />
        </label>
        <label className="block text-sm">
          <span className="label block text-muted-foreground">Password</span>
          <input
            className={input}
            name="password"
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            minLength={8}
            required
          />
          <span className="mt-1 block text-xs text-muted-foreground">At least 8 characters.</span>
        </label>

        {shown.error && (
          <p role="alert" className="text-sm text-destructive">
            {shown.error}
            {mode === "signin" && /wrong email/i.test(shown.error) && (
              <>
                {" "}New here?{" "}
                <button type="button" className="underline underline-offset-2" onClick={() => setMode("signup")}>
                  Create an account
                </button>
                .
              </>
            )}
          </p>
        )}
        {shown.message && <p role="status" className="text-sm text-rust">{shown.message}</p>}

        <button type="submit" disabled={pending} className="btn-ember mt-2 inline-flex h-12 w-full items-center justify-between px-5 text-base">
          {pending ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          <span aria-hidden>↗</span>
        </button>
      </form>
    </div>
  );
}
