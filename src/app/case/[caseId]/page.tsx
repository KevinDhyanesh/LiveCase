import { notFound, redirect } from "next/navigation";
import { toPublicCase } from "@/server/cases/public";
import { createSupabaseCatalog } from "@/server/cases/supabase-catalog";
import { getUser } from "@/lib/supabase/server";
import { CaseRoom } from "@/components/case-room/case-room";

export function generateStaticParams() {
  return [{ caseId: "asian-paints-q2-fy27" }];
}

export default async function CasePage({ params, searchParams }: PageProps<"/case/[caseId]">) {
  const { caseId } = await params;
  const { session } = await searchParams;
  const seed = await createSupabaseCatalog().get(caseId);
  if (!seed) notFound();

  const resumeId = typeof session === "string" ? session : undefined;
  if (!(await getUser())) {
    const here = `/case/${caseId}${resumeId ? `?session=${encodeURIComponent(resumeId)}` : ""}`;
    redirect(`/login?next=${encodeURIComponent(here)}`);
  }

  // Only the public copy crosses to the browser.
  return <CaseRoom caseInfo={toPublicCase(seed)} resumeId={resumeId} />;
}
