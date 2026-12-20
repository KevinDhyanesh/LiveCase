import { Wordmark } from "@/components/site/site-header";
import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;
  return (
    <main id="main" className="grid min-h-svh flex-1 lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-14 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Wordmark />
          <h1 className="enter mt-10 text-[clamp(2.8rem,7vw,5.5rem)] uppercase leading-[0.95]">
            Sign in to <span className="mark italic">practise.</span>
          </h1>
          <p className="enter mt-5 text-muted-foreground" style={{ "--d": 1 } as React.CSSProperties}>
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
      <div aria-hidden className="flare-flow relative hidden overflow-hidden border-l border-ink text-ink lg:block">
        <div className="relative flex h-full flex-col justify-between p-14">
          <p className="label">The case room / 01 to 04</p>
          <div>
          <p className="font-display text-8xl uppercase leading-[0.95]">
            Clarify.
            <br />
            Structure.
            <br />
            <em>Analyse.</em>
            <br />
            Synthesise.
          </p>
          <p className="mt-8 max-w-sm text-sm">
            Every number in every exhibit cites the page of the company filing it came from.
          </p>
          </div>
        </div>
      </div>
    </main>
  );
}
