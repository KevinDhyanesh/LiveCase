"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import type { DraftCheck } from "@/server/factory/checks";

type Check = Omit<DraftCheck, "seed">;

export function DraftEditor({
  id,
  initialJson,
  initialCheck,
  published,
  sourceText,
  sourceUrl,
}: {
  id: string;
  initialJson: string;
  initialCheck: Check;
  published: string | null;
  sourceText: string;
  sourceUrl: string;
}) {
  const [json, setJson] = useState(initialJson);
  const [check, setCheck] = useState<Check>(initialCheck);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<"save" | "publish" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [liveCase, setLiveCase] = useState<string | null>(published);

  async function save(): Promise<boolean> {
    setBusy("save");
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/drafts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seedJson: json }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "Could not save.");
        return false;
      }
      setCheck(data.check);
      setDirty(false);
      setMessage("Saved and checked.");
      return true;
    } finally {
      setBusy(null);
    }
  }

  async function publish() {
    if (dirty && !(await save())) return;
    setBusy("publish");
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/drafts/${id}/publish`, { method: "POST" });
      const data = await res.json();
      if (data.check) setCheck(data.check);
      if (!res.ok) setMessage(data.error ?? "Could not publish.");
      else setLiveCase(data.caseId);
    } finally {
      setBusy(null);
    }
  }

  const problems = check.errors.length + check.unmatched.length + check.badPages.length;

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section className="min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">Draft case</h1>
          {liveCase && (
            <Link href={`/case/${liveCase}`} className="text-sm text-accent-brand underline-offset-4 hover:underline">
              Published: play /case/{liveCase}
            </Link>
          )}
        </div>
        <textarea
          aria-label="Case seed JSON"
          value={json}
          readOnly={!!liveCase}
          onChange={(e) => {
            setJson(e.target.value);
            setDirty(true);
          }}
          spellCheck={false}
          className="mt-3 h-[70vh] w-full resize-y rounded-lg border border-input bg-transparent p-3 font-mono text-xs leading-relaxed outline-none focus-visible:border-ring"
        />
        {!liveCase && (
          <div className="mt-3 flex items-center gap-3">
            <Button variant="outline" onClick={() => void save()} disabled={busy !== null}>
              {busy === "save" ? "Checking…" : "Save and check"}
            </Button>
            <Button
              onClick={() => void publish()}
              disabled={busy !== null || (!dirty && !check.publishable)}
              className="bg-accent-brand font-semibold text-black hover:bg-accent-brand/85"
            >
              {busy === "publish" ? "Publishing…" : "Publish"}
            </Button>
            {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
          </div>
        )}
      </section>

      <aside className="space-y-4 text-sm">
        <div className="rounded-xl border border-border p-4">
          <h2 className="font-semibold">Checks</h2>
          {dirty && <p className="mt-1 text-xs text-muted-foreground">You have unsaved edits. Save to re-check.</p>}
          {problems === 0 ? (
            <p className="mt-2 text-accent-brand">All clear: every number is in the source.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {check.errors.map((e) => (
                <li key={e} className="text-destructive">{e}</li>
              ))}
              {check.unmatched.map((u, i) => (
                <li key={`${u.exhibitId}-${u.value}-${i}`} className="text-destructive">
                  <span className="font-mono">{u.value}</span> in {u.exhibitId} is not in the source text
                </li>
              ))}
              {check.badPages.map((b) => (
                <li key={b.exhibitId} className="text-destructive">
                  {b.exhibitId}: page <span className="font-mono">{b.pdfPage}</span> has no [page] marker
                </li>
              ))}
            </ul>
          )}
        </div>
        <details className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer font-semibold">Source text</summary>
          <a href={sourceUrl} target="_blank" rel="noreferrer" className="mt-2 block truncate text-xs underline">{sourceUrl}</a>
          <pre className="mt-2 max-h-[50vh] overflow-auto whitespace-pre-wrap font-mono text-xs text-muted-foreground">{sourceText}</pre>
        </details>
        <Link href="/admin/factory" className={buttonVariants({ variant: "ghost", size: "sm" })}>Back to all drafts</Link>
      </aside>
    </div>
  );
}
