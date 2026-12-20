import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { listHistory } from "@/server/api/handlers";
import { requestCtx } from "@/server/api/context";
import { signOut } from "@/app/login/actions";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";

type Row = { id: string; caseId: string; caseTitle: string; stage: string; startedAt: number; overall: number | null };

const fmtDate = (ms: number) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function HistoryPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/history");

  const res = await listHistory(await requestCtx(user.id));
  const data = (await res.json()) as { sessions?: Row[]; error?: string };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        active="/history"
        right={
          <form action={signOut}>
            <button type="submit" className="link-draw min-h-11 text-sm text-muted-foreground hover:text-foreground">
              Sign out
            </button>
          </form>
        }
      />
      <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="enter text-5xl leading-none sm:text-7xl">
              Your <em className="text-ember">cases</em>
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">Signed in as {user.email}</p>
          </div>
          <Link href="/cases" className="btn-ember inline-flex min-h-11 items-center rounded-full px-6 text-sm font-semibold">
            New case
          </Link>
        </div>

        {data.error && <p role="alert" className="mt-6 text-sm text-destructive">{data.error}</p>}
        {data.sessions?.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center">
            <p className="font-display text-3xl">Nothing here yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">Start a case and it will be saved here, ready to resume.</p>
          </div>
        )}

        {!!data.sessions?.length && (
          <ul className="mt-10 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {data.sessions.map((s, i) => (
              <li key={s.id} className="enter" style={{ "--d": Math.min(i, 6) * 0.5 } as React.CSSProperties}>
                <Link
                  href={`/case/${s.caseId}?session=${s.id}`}
                  className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-accent/60"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-display truncate text-2xl leading-tight">{s.caseTitle}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      <span className="num">{fmtDate(s.startedAt)}</span> ·{" "}
                      {s.stage === "done" ? "Finished" : <span className="text-amber">In progress, {s.stage}</span>}
                    </p>
                  </div>
                  <span className="num w-16 text-right text-lg">{s.overall != null ? s.overall.toFixed(1) : "–"}</span>
                  <span className="text-sm text-ember">
                    {s.stage === "done" ? "View" : "Resume"}{" "}
                    <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
