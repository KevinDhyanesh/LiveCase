import { Wordmark } from "@/components/site/site-header";
import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;
  return (
    <main id="main" className="grid min-h-svh flex-1 lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-14 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Wordmark />
          <h1 className="enter mt-10 text-5xl leading-none sm:text-6xl">
            Sign in to <em className="text-ember">practise</em>
          </h1>
          <p className="enter mt-3 text-sm text-muted-foreground" style={{ "--d": 1 } as React.CSSProperties}>
            Your cases and scores are saved to your account.
          </p>
          {error === "confirm" && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              That confirmation link didn&apos;t work. Try signing in, or create the account again.
            </p>
          )}
          <div className="enter" style={{ "--d": 2 } as React.CSSProperties}>
            <LoginForm next={typeof next === "string" ? next : undefined} />
          </div>
        </div>
      </div>

      {/* Decorative panel on wide screens: the case room's own vocabulary, set large */}
      <div aria-hidden className="relative hidden overflow-hidden border-l border-border/60 bg-surface lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_70%_30%,oklch(0.72_0.19_47/0.28),transparent_70%)]" />
        <div className="relative flex h-full flex-col justify-end p-14">
          <p className="font-display text-7xl leading-[0.95] text-foreground/90">
            Clarify.
            <br />
            Structure.
            <br />
            <em className="text-ember">Analyse.</em>
            <br />
            Synthesise.
          </p>
          <p className="mt-8 max-w-sm text-sm text-muted-foreground">
            Every number in every exhibit cites the page of the company filing it came from.
          </p>
        </div>
      </div>
    </main>
  );
}
