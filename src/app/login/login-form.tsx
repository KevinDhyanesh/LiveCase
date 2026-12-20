"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authenticate, type AuthState } from "./actions";

const input =
  "h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

type Mode = "signin" | "signup";

export function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<Mode>("signin");
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});
  // Only show the result of the last submit if it came from the tab that's open now.
  const shown = state.mode === mode ? state : {};

  return (
    <div className="mt-8">
      <div role="tablist" aria-label="Sign in or create an account" className="grid grid-cols-2 rounded-lg bg-muted p-1 text-sm">
        {(["signin", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={cn(
              "h-9 rounded-md font-medium transition-colors",
              mode === m ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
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
          <span className="mb-1.5 block font-medium">Email</span>
          <input className={input} name="email" type="email" autoComplete="email" required />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">Password</span>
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
        {shown.message && <p role="status" className="text-sm text-accent-brand">{shown.message}</p>}

        <Button type="submit" disabled={pending} className="h-11 w-full bg-accent-brand font-semibold text-black hover:bg-accent-brand/85">
          {pending ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>
    </div>
  );
}
