import Link from "next/link";

// Placeholder: the real case picker comes in a later batch.
export default function CasesPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Coming soon
      </p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight">
        The case picker is on its way.
      </h1>
      <Link
        href="/"
        className="mt-8 text-sm text-accent-brand underline-offset-4 hover:underline"
      >
        Back to home
      </Link>
    </main>
  );
}
