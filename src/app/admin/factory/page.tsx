import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { listDrafts } from "@/server/factory/handlers";
import { createSupabaseFactory } from "@/server/factory/supabase";
import type { DraftSummary } from "@/server/factory/types";
import { NewDraftForm } from "./new-draft-form";
import { RefreshPanel } from "./refresh-panel";
import { AccuracyStats } from "@/components/accuracy/accuracy-stats";
import { summarise, type DraftAccuracy } from "@/server/factory/accuracy";
import { listPickerCases } from "@/server/api/handlers";
import { createSupabaseCatalog } from "@/server/cases/supabase-catalog";
import { refreshQueue } from "@/lib/refresh-queue";

const fmt = (ms: number) => new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function FactoryPage({ searchParams }: PageProps<"/admin/factory">) {
  const user = await getUser();
  // Not signed in, or not an admin: this page doesn't exist for them.
  if (!user?.isAdmin) notFound();

  const res = await listDrafts({ factory: createSupabaseFactory(), ai: null, user: { id: user.id, isAdmin: true } });
  const { drafts = [] } = (await res.json()) as { drafts?: DraftSummary[] };
  const scoredDrafts = drafts.map((d) => d.aiAccuracy).filter((a): a is DraftAccuracy => !!a);
  const rows = refreshQueue(await listPickerCases({ cases: createSupabaseCatalog() }), new Date());
  const { company, quarter } = await searchParams;
  const prefillDoc =
    typeof company === "string" && typeof quarter === "string" ? `${company}, ${quarter} results (investor presentation)` : undefined;

  return (
    <div className="flex min-h-screen flex-col">
    <SiteHeader right={<span className="stamp text-rust">Admin</span>} />
    <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-8">
      <p className="enter label text-muted-foreground">Admin / New cases</p>
      <h1 className="enter mt-5 text-[clamp(2.8rem,8vw,6.5rem)] uppercase leading-[0.95]" style={{ "--d": 1 } as React.CSSProperties}>
        Case <span className="mark italic" style={{ "--d": 1 } as React.CSSProperties}>factory.</span>
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Upload or paste a company&apos;s results report. The AI drafts a case, the server checks that every exhibit
        number is in your text, and you publish it when it&apos;s clean.
      </p>

      <RefreshPanel rows={rows} />

      {/* How accurate the AI was on your real drafts, scored before any edit */}
      <section aria-labelledby="ai-accuracy" className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="ai-accuracy" className="font-display text-3xl uppercase leading-none">AI accuracy on your drafts</h2>
          <a href="/accuracy" className="link-draw label text-muted-foreground">Benchmark ↗</a>
        </div>
        {scoredDrafts.length ? (
          <div className="mt-4">
            <AccuracyStats summary={summarise(scoredDrafts)} />
            <p className="label mt-2 text-muted-foreground">Across {scoredDrafts.length} AI draft{scoredDrafts.length === 1 ? "" : "s"}, scored before any edit</p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">Each new draft is scored the moment the AI writes it. Make one to start the record.</p>
        )}
      </section>

      <NewDraftForm key={prefillDoc ?? "blank"} defaultDoc={prefillDoc} />

      <h2 className="mt-14 text-3xl">Drafts</h2>
      {drafts.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No drafts yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
          {drafts.map((d) => (
            <li key={d.id}>
              <Link href={`/admin/factory/${d.id}`} className="flex items-center gap-4 px-4 py-3 text-sm hover:bg-muted/40">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{d.title ?? "(untitled draft)"}</p>
                  <p className="truncate text-xs text-muted-foreground">{d.sourceDoc} · {fmt(d.updatedAt)}</p>
                </div>
                <span className={d.status === "published" ? "text-xs text-accent-brand" : "text-xs text-muted-foreground"}>
                  {d.status === "published" ? `Published · ${d.caseId}` : "Draft"}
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
