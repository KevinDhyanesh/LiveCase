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
      <p className="enter label text-muted-foreground">Your file / Progress</p>
      <h1 className="enter mt-5 text-[clamp(2.8rem,8vw,6.5rem)] uppercase leading-[0.95]" style={{ "--d": 1 } as React.CSSProperties}>
        Your <span className="mark italic" style={{ "--d": 1 } as React.CSSProperties}>progress.</span>
      </h1>
      {data.error && <p role="alert" className="mt-4 text-sm text-destructive">{data.error}</p>}

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <section className="enter border border-ink bg-card p-6" style={{ "--d": 1 } as React.CSSProperties}>
          <h2 className="label text-muted-foreground">Cases scored</h2>
          <p className="mt-3 font-display text-8xl leading-[0.8]">{data.history?.length ?? 0}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Recent average:{" "}
            <span className="num text-foreground">{data.averageOverall != null ? `${data.averageOverall.toFixed(1)} / 5` : "–"}</span>
          </p>
        </section>

        <section className="enter border border-ink bg-card p-6" style={{ "--d": 2 } as React.CSSProperties}>
          <h2 className="label text-muted-foreground">Weakest skill</h2>
          {data.weakestSkill ? (
            <>
              <p className="font-display mt-3 text-4xl leading-none">
                {data.weakestSkill.label} <span className="num text-xl text-rust">{data.weakestSkill.average.toFixed(1)}</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{data.weakestSkill.tip}</p>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">Finish a case to see which skill to work on.</p>
          )}
        </section>

        <section className="enter flare-flow border border-ink p-6 text-ink" style={{ "--d": 3 } as React.CSSProperties}>
          <h2 className="label">Next drill</h2>
          {data.nextDrill?.case ? (
            <>
              <p className="font-display mt-3 text-4xl leading-none">{data.nextDrill.case.company}</p>
              <p className="mt-2 text-sm">{data.nextDrill.case.title}</p>
              <p className="mt-2 text-xs">{data.nextDrill.reason}</p>
              <Link
                href={`/case/${data.nextDrill.caseId}`}
                className="btn-ink mt-5 inline-flex min-h-11 items-center bg-paper px-5 text-sm font-semibold"
              >
                Start this case
              </Link>
            </>
          ) : (
            <p className="mt-3 text-sm">No cases available yet.</p>
          )}
        </section>
      </div>

      {data.history?.length ? (
        <ProgressCharts history={data.history} skills={data.skillAverages} />
      ) : (
        <div className="mt-10 border border-dashed border-ink p-10 text-center">
          <p className="font-display text-3xl">Your chart starts with your first case.</p>
          <p className="mt-2 text-sm text-muted-foreground">Finish a case and open its scorecard; your scores land here.</p>
          <Link href="/cases" className="btn-ember mt-6 inline-flex min-h-11 items-center px-6 text-sm font-semibold">
            Pick a case
          </Link>
        </div>
      )}
    </main>
    <SiteFooter />
    </div>
  );
}
