"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const field =
  "w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function NewDraftForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <form action={submit} className="mt-8 space-y-4 rounded-xl border border-border p-5">
      <h2 className="font-semibold">New case from a report</h2>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Document name</span>
        <input name="sourceDoc" required className={field} placeholder="Tata Motors, Q2 FY27 investor presentation (29 Oct 2026)" />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Link to the document</span>
        <input name="sourceUrl" type="url" required className={field} placeholder="https://…" />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium">Report text</span>
        <textarea
          name="sourceText"
          required
          rows={12}
          className={`${field} font-mono`}
          placeholder={"[page 5]\nRevenue from operations ₹ 1,04,444 crore, up 7.5%…\n\n[page 6]\n…"}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          Put <span className="font-mono">[page N]</span> before the text from each PDF page, so every number can be traced.
        </span>
      </label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={busy} className="bg-accent-brand font-semibold text-black hover:bg-accent-brand/85">
        {busy ? "Drafting… (up to a minute)" : "Draft the case"}
      </Button>
    </form>
  );
}
