"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const field =
  "w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function NewDraftForm({ defaultDoc }: { defaultDoc?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [reading, setReading] = useState(false);
  const [pdfNote, setPdfNote] = useState<string | null>(null);

  // Upload a results PDF: the server reads it and returns the text with [page N] markers already in place.
  async function readPdf(file: File | undefined) {
    if (!file) return;
    setReading(true);
    setError(null);
    setPdfNote(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/api/admin/extract-pdf", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) return setError(data.error ?? "Could not read the PDF.");
      setText(data.text);
      setPdfNote(
        `Read ${data.pages} pages.` + (data.truncated ? " The report was long, so the text stops at a whole page before the 60,000-character limit." : "")
      );
    } catch {
      setError("Could not reach the server.");
    } finally {
      setReading(false);
    }
  }

  async function submit(form: FormData) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceDoc: form.get("sourceDoc"),
          sourceUrl: form.get("sourceUrl"),
          sourceText: form.get("sourceText"),
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Could not create the draft.");
      else router.push(`/admin/factory/${data.id}`);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form id="new-draft" action={submit} className="mt-8 scroll-mt-24 space-y-4 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-semibold">New case from a report</h2>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Document name</span>
        <input name="sourceDoc" required defaultValue={defaultDoc} className={field} placeholder="Tata Motors, Q2 FY27 investor presentation (29 Oct 2026)" />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Link to the document</span>
        <input name="sourceUrl" type="url" required className={field} placeholder="https://…" />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Upload the results PDF</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          disabled={reading}
          onChange={(e) => void readPdf(e.target.files?.[0])}
          className="block w-full text-sm file:mr-3 file:min-h-11 file:border file:border-ink file:bg-ink file:px-4 file:text-paper"
        />
        <span className="mt-1 block text-xs text-muted-foreground" role="status">
          {reading ? "Reading the PDF…" : pdfNote ?? "Up to 15 MB. The text below fills in with a [page N] marker for every page."}
        </span>
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Report text</span>
        <textarea
          name="sourceText"
          required
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
          className={`${field} font-mono`}
          placeholder={"[page 5]\nRevenue from operations ₹ 1,04,444 crore, up 7.5%…\n\n[page 6]\n…"}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          Or paste it yourself, with <span className="font-mono">[page N]</span> before the text from each PDF page, so every number can be traced.
        </span>
      </label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={busy || reading} className="btn-ember min-h-11 px-6 font-semibold">
        {busy ? "Drafting… (up to a minute)" : "Draft the case"}
      </Button>
    </form>
  );
}
