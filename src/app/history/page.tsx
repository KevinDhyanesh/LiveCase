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
          // Guests have no email or password, so signing out would lose their cases for good.
          user.email && <form action={signOut}>
            <button type="submit" className="link-draw min-h-11 text-sm text-muted-foreground hover:text-foreground">
              Sign out
            </button>
          </form>
        }
      />
      <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="enter label text-muted-foreground">Your file / History</p>
            <h1 className="enter mt-5 text-[clamp(2.8rem,8vw,6.5rem)] uppercase leading-[0.95]" style={{ "--d": 1 } as React.CSSProperties}>
              Your <span className="mark italic" style={{ "--d": 1 } as React.CSSProperties}>cases.</span>
            </h1>
            <p className="mt-4 text-sm text-muted-foreground">
              {user.email ? `Signed in as ${user.email}` : "Saved on this browser. Use the same browser to come back to them."}
            </p>
          </div>
          <Link href="/cases" className="btn-ember inline-flex min-h-11 items-center px-6 text-sm font-semibold">
            New case
          </Link>
        </div>

        {data.error && <p role="alert" className="mt-6 text-sm text-destructive">{data.error}</p>}
        {data.sessions?.length === 0 && (
          <div className="mt-10 border border-dashed border-ink p-10 text-center">
            <p className="font-display text-3xl">Nothing here yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">Start a case and it will be saved here, ready to resume.</p>
          </div>
        )}

        {!!data.sessions?.length && (
          <ul className="mt-10 border-t border-ink">
            {data.sessions.map((s, i) => (
              <li key={s.id} className="enter border-b border-ink" style={{ "--d": Math.min(i, 6) * 0.5 } as React.CSSProperties}>
                <Link
                  href={`/case/${s.caseId}?session=${s.id}`}
                  className="group flex items-center gap-4 px-2 py-5 transition-colors hover:bg-amber/20 sm:px-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-display truncate text-2xl leading-tight">{s.caseTitle}</p>
                    <p className="label mt-1.5 text-muted-foreground">
                      <span className="num">{fmtDate(s.startedAt)}</span> ·{" "}
                      {s.stage === "done" ? "Finished" : <span className="text-rust">In progress / {s.stage}</span>}
                    </p>
                  </div>
                  <span className="w-16 text-right font-display text-4xl leading-none">{s.overall != null ? s.overall.toFixed(1) : "–"}</span>
                  <span className="hidden text-sm font-medium sm:inline">
                    {s.stage === "done" ? "View" : "Resume"}{" "}
                    <span aria-hidden className="flare ml-1 inline-grid size-8 place-items-center border border-ink transition-transform duration-300 group-hover:translate-x-1">→</span>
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
