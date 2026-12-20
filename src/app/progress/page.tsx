import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { getProgress } from "@/server/api/handlers";
import { requestCtx } from "@/server/api/context";
import type { Progress } from "@/lib/progress";
import type { PickerCase } from "@/lib/picker";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProgressCharts } from "./progress-charts";

type ProgressView = Omit<Progress, "history" | "nextDrill"> & {
  history: (Progress["history"][number] & { caseTitle: string; company: string })[];
  nextDrill: (NonNullable<Progress["nextDrill"]> & { case?: PickerCase }) | null;
  error?: string;
};

export default async function ProgressPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/progress");
  const data = (await (await getProgress(await requestCtx(user.id))).json()) as ProgressView;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <header className="flex items-center justify-between">
        <Link href="/" className="font-mono text-sm font-semibold">LiveCase</Link>
        <nav className="flex gap-5 text-sm text-muted-foreground">
          <Link href="/cases" className="hover:text-foreground">Cases</Link>
          <Link href="/history" className="hover:text-foreground">Your cases</Link>
        </nav>
      </header>

      <h1 className="mt-10 text-3xl font-bold tracking-tight">Your progress</h1>
      {data.error && <p role="alert" className="mt-4 text-sm text-destructive">{data.error}</p>}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground">Cases scored</h2>
          <p className="mt-2 font-mono text-3xl font-bold">{data.history?.length ?? 0}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Recent average:{" "}
            <span className="font-mono">{data.averageOverall != null ? `${data.averageOverall.toFixed(1)} / 5` : "–"}</span>
          </p>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground">Weakest skill</h2>
          {data.weakestSkill ? (
            <>
              <p className="mt-2 text-xl font-bold">
                {data.weakestSkill.label}{" "}
                <span className="font-mono text-base text-accent-brand">{data.weakestSkill.average.toFixed(1)}</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{data.weakestSkill.tip}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">Finish a case to see which skill to work on.</p>
          )}
        </section>

        <section className="rounded-xl border border-accent-brand/40 bg-card p-5">
          <h2 className="text-xs uppercase tracking-wider text-muted-foreground">Next drill</h2>
          {data.nextDrill?.case ? (
            <>
              <p className="mt-2 text-xl font-bold">{data.nextDrill.case.company}</p>
              <p className="text-sm text-muted-foreground">{data.nextDrill.case.title}</p>
              <p className="mt-2 text-xs text-muted-foreground">{data.nextDrill.reason}</p>
              <Link
                href={`/case/${data.nextDrill.caseId}`}
                className={cn(buttonVariants({ size: "sm" }), "mt-4 bg-accent-brand font-semibold text-black hover:bg-accent-brand/85")}
              >
                Start this case
              </Link>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">No cases available yet.</p>
          )}
        </section>
      </div>

      {data.history?.length ? (
        <ProgressCharts history={data.history} skills={data.skillAverages} />
      ) : (
        <p className="mt-10 text-sm text-muted-foreground">
          No scored cases yet. <Link href="/cases" className="text-accent-brand underline-offset-4 hover:underline">Pick a case</Link>{" "}
          and finish it to start your chart.
        </p>
      )}
    </main>
  );
}
