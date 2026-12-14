import { notFound } from "next/navigation";
import { getCase } from "@/server/cases";
import { toPublicCase } from "@/server/cases/public";
import { CaseRoom } from "@/components/case-room/case-room";

export function generateStaticParams() {
  return [{ caseId: "asian-paints-q2-fy27" }];
}

export default async function CasePage({ params }: PageProps<"/case/[caseId]">) {
  const { caseId } = await params;
  const seed = getCase(caseId);
  if (!seed) notFound();
  // Only the public copy crosses to the browser.
  return <CaseRoom caseInfo={toPublicCase(seed)} />;
}
