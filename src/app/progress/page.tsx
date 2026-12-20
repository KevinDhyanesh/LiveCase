import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { getProgress } from "@/server/api/handlers";
import { requestCtx } from "@/server/api/context";
import type { Progress } from "@/lib/progress";
import type { PickerCase } from "@/lib/picker";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";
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
    <div className="flex min-h-screen flex-col">
    <SiteHeader active="/progress" />
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="enter text-5xl leading-none sm:text-7xl">
        Your <em className="text-ember">progress</em>
      </h1>
      {data.error && <p role="alert" className="mt-4 text-sm text-destructive">{data.error}</p>}

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <section className="enter rounded-2xl border border-border bg-card p-6" style={{ "--d": 1 } as React.CSSProperties}>
          <h2 className="font-sans text-xs uppercase tracking-[0.14em] text-muted-foreground">Cases scored</h2>
          <p className="num mt-3 text-5xl font-semibold">{data.history?.length ?? 0}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Recent average:{" "}
            <span className="num text-foreground">{data.averageOverall != null ? `${data.averageOverall.toFixed(1)} / 5` : "–"}</span>
          </p>
        </section>

        <section className="enter rounded-2xl border border-border bg-card p-6" style={{ "--d": 2 } as React.CSSProperties}>
          <h2 className="font-sans text-xs uppercase tracking-[0.14em] text-muted-foreground">Weakest skill</h2>
          {data.weakestSkill ? (
            <>
              <p className="font-display mt-3 text-4xl leading-none">
                {data.weakestSkill.label} <span className="num text-xl text-ember">{data.weakestSkill.average.toFixed(1)}</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{data.weakestSkill.tip}</p>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">Finish a case to see which skill to work on.</p>
          )}
        </section>

        <section className="enter relative overflow-hidden rounded-2xl border border-ember/40 bg-card p-6" style={{ "--d": 3 } as React.CSSProperties}>
          <span aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-ember/15 blur-2xl" />
          <h2 className="font-sans text-xs uppercase tracking-[0.14em] text-ember">Next drill</h2>
          {data.nextDrill?.case ? (
            <>
              <p className="font-display mt-3 text-4xl leading-none">{data.nextDrill.case.company}</p>
              <p className="mt-2 text-sm text-muted-foreground">{data.nextDrill.case.title}</p>
              <p className="mt-2 text-xs text-muted-foreground">{data.nextDrill.reason}</p>
              <Link
                href={`/case/${data.nextDrill.caseId}`}
                className="btn-ember mt-5 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold"
              >
                Start this case
              </Link>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No cases available yet.</p>
          )}
        </section>
      </div>

      {data.history?.length ? (
        <ProgressCharts history={data.history} skills={data.skillAverages} />
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="font-display text-3xl">Your chart starts with your first case.</p>
          <p className="mt-2 text-sm text-muted-foreground">Finish a case and open its scorecard; your scores land here.</p>
          <Link href="/cases" className="btn-ember mt-6 inline-flex min-h-11 items-center rounded-full px-6 text-sm font-semibold">
            Pick a case
          </Link>
        </div>
      )}
    </main>
    <SiteFooter />
    </div>
  );
}
