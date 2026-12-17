import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { createSupabaseFactory } from "@/server/factory/supabase";
import { validateDraft } from "@/server/factory/checks";
import { DraftEditor } from "./draft-editor";

export default async function DraftPage({ params }: PageProps<"/admin/factory/[id]">) {
  const user = await getUser();
  if (!user?.isAdmin) notFound();
  const { id } = await params;
  const draft = await createSupabaseFactory().get(id);
  if (!draft) notFound();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
      <header className="flex items-center gap-4">
        <Link href="/admin/factory" className="text-sm text-muted-foreground hover:text-foreground">← Case factory</Link>
        <span className="truncate text-sm text-muted-foreground">{draft.sourceDoc}</span>
      </header>
      <DraftEditor
        id={draft.id}
        initialJson={draft.seedJson}
        initialCheck={validateDraft(draft.seedJson, draft.sourceText)}
        published={draft.status === "published" ? draft.caseId : null}
        sourceText={draft.sourceText}
        sourceUrl={draft.sourceUrl}
      />
    </main>
  );
}
