import { io } from "next/cache";
import { listPickerCases } from "@/server/api/handlers";
import { createSupabaseCatalog } from "@/server/cases/supabase-catalog";
import { newThisWeek } from "@/lib/picker";
import { SiteFooter, SiteHeader } from "@/components/site/site-header";
import { CasePicker } from "./case-picker";

export default async function CasesPage() {
  // Published factory cases come from the database, and "new this week" depends on today's date:
  // both are per-request work, so tell Next.js not to prerender past this point.
  await io();
  const cases = await listPickerCases({ cases: createSupabaseCatalog() });
  const fresh = newThisWeek(cases, new Date());

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="/cases" />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <h1 className="enter text-5xl leading-none sm:text-7xl">
          Pick a <em className="text-ember">case</em>
        </h1>
        <p className="enter mt-4 max-w-xl text-muted-foreground" style={{ "--d": 1 } as React.CSSProperties}>
          Every case is built from a real company&apos;s latest published results, and every number shows the page it came from.
        </p>
        <CasePicker cases={cases} newIds={fresh.map((c) => c.id)} />
      </main>
      <SiteFooter />
    </div>
  );
}
