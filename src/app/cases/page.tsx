import Link from "next/link";
import { io } from "next/cache";
import { listPickerCases } from "@/server/api/handlers";
import { createSupabaseCatalog } from "@/server/cases/supabase-catalog";
import { newThisWeek } from "@/lib/picker";
import { CasePicker } from "./case-picker";

export default async function CasesPage() {
  // Published factory cases come from the database, and "new this week" depends on today's date:
  // both are per-request work, so tell Next.js not to prerender past this point.
  await io();
  const cases = await listPickerCases({ cases: createSupabaseCatalog() });
  const fresh = newThisWeek(cases, new Date());

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <header className="flex items-center justify-between">
        <Link href="/" className="font-mono text-sm font-semibold">LiveCase</Link>
        <nav className="flex gap-5 text-sm text-muted-foreground">
          <Link href="/progress" className="hover:text-foreground">Progress</Link>
          <Link href="/history" className="hover:text-foreground">Your cases</Link>
        </nav>
      </header>
      <h1 className="mt-10 text-3xl font-bold tracking-tight">Pick a case</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Each case uses a real company&apos;s latest published results. Every number shows its source.
      </p>
      <CasePicker cases={cases} newIds={fresh.map((c) => c.id)} />
    </main>
  );
}
