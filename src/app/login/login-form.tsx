"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { authenticate, type AuthState } from "./actions";

const input =
  "h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});

  return (
    <form action={action} className="mt-8 space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Email</span>
        <input className={input} name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Password</span>
        <input className={input} name="password" type="password" autoComplete="current-password" minLength={8} required />
        <span className="mt-1 block text-xs text-muted-foreground">At least 8 characters.</span>
      </label>

      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-accent-brand">{state.message}</p>}

      <div className="flex gap-3 pt-2">
        <Button type="submit" name="intent" value="signin" disabled={pending} className="h-11 flex-1 bg-accent-brand font-semibold text-black hover:bg-accent-brand/85">
          Sign in
        </Button>
        <Button type="submit" name="intent" value="signup" disabled={pending} variant="outline" className="h-11 flex-1">
          Create account
        </Button>
      </div>
    </form>
  );
}
