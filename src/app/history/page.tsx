import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { listHistory } from "@/server/api/handlers";
import { requestCtx } from "@/server/api/context";
import { signOut } from "@/app/login/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Row = { id: string; caseId: string; caseTitle: string; stage: string; startedAt: number; overall: number | null };

const fmtDate = (ms: number) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function HistoryPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/history");

  const res = await listHistory(await requestCtx(user.id));
  const data = (await res.json()) as { sessions?: Row[]; error?: string };

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <header className="flex items-center justify-between">
        <Link href="/" className="font-mono text-sm font-semibold">LiveCase</Link>
        <Link href="/progress" className="ml-auto mr-5 text-sm text-muted-foreground hover:text-foreground">Progress</Link>
        <form action={signOut} className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{user.email}</span>
          <Button type="submit" size="sm" variant="outline">Sign out</Button>
        </form>
      </header>

      <div className="mt-10 flex items-end justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Your cases</h1>
        <Link
          href="/cases"
          className={cn(buttonVariants(), "bg-accent-brand font-semibold text-black hover:bg-accent-brand/85")}
        >
          New case
        </Link>
      </div>

      {data.error && <p role="alert" className="mt-6 text-sm text-destructive">{data.error}</p>}
      {data.sessions?.length === 0 && (
        <p className="mt-6 text-sm text-muted-foreground">No cases yet. Start one and it will be saved here.</p>
      )}

      <ul className="mt-6 divide-y divide-border rounded-xl border border-border">
        {data.sessions?.map((s) => (
          <li key={s.id} className="flex items-center gap-4 px-4 py-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{s.caseTitle}</p>
              <p className="text-xs text-muted-foreground">{fmtDate(s.startedAt)} · {s.stage === "done" ? "Finished" : `In progress (${s.stage})`}</p>
            </div>
            <span className="w-16 text-right font-mono">{s.overall != null ? `${s.overall.toFixed(1)}/5` : "–"}</span>
            <Link href={`/case/${s.caseId}?session=${s.id}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
              {s.stage === "done" ? "View" : "Resume"}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
