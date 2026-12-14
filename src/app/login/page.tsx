import Link from "next/link";
import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <Link href="/" className="font-mono text-sm font-semibold">LiveCase</Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">Sign in to practise</h1>
      <p className="mt-2 text-sm text-muted-foreground">Your cases and scores are saved to your account.</p>
      {error === "confirm" && (
        <p role="alert" className="mt-4 text-sm text-destructive">That confirmation link didn&apos;t work. Try signing in, or create the account again.</p>
      )}
      <LoginForm next={typeof next === "string" ? next : undefined} />
    </main>
  );
}
