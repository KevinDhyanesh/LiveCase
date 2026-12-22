import { it } from "vitest";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getAiProvider } from "@/server/ai";
import { draftCase } from "@/server/factory/draft";
import { measureDraft, summarise, type DraftAccuracy } from "@/server/factory/accuracy";

// Benchmark: give the case factory each official source we built a case from by hand, and measure
// how many of the numbers in its raw draft really appear in that source (and whether its pages exist).
const SOURCES = join(process.cwd(), "src/server/cases/sources");
const OUT = join(process.cwd(), "docs/eval/factory-accuracy.json");
const PAUSE_MS = 8000; // stay inside the Gemini free tier's per-minute limit

it("measures the case factory against every hand-checked source", async () => {
  const ai = getAiProvider();
  if (!ai) throw new Error("Add GEMINI_API_KEY to .env.local first.");
  const files = readdirSync(SOURCES).filter((f) => f.endsWith(".txt")).sort();
  const only = process.env.EVAL_ONLY?.split(",");
  const rows: ({ caseId: string; seconds: number } & (DraftAccuracy | { error: string }))[] = [];

  for (const file of files) {
    const caseId = file.replace(/\.txt$/, "");
    if (only && !only.includes(caseId)) continue;
    const text = readFileSync(join(SOURCES, file), "utf8").replace(/^\uFEFF/, "");
    const [doc, url] = text.split(/\r?\n/);
    const sourceUrl = /^https?:\/\//.test(url) ? url : (text.match(/https?:\/\/\S+/)?.[0] ?? "https://example.com");
    const started = Date.now();
    try {
      const seedJson = await draftCase({ sourceDoc: doc, sourceUrl, sourceText: text }, ai);
      rows.push({ caseId, seconds: Math.round((Date.now() - started) / 1000), ...measureDraft(seedJson, text) });
    } catch (err) {
      rows.push({ caseId, seconds: Math.round((Date.now() - started) / 1000), error: (err as Error).name });
    }
    console.log(caseId, JSON.stringify(rows.at(-1)));
    await new Promise((r) => setTimeout(r, PAUSE_MS));
  }

  const scored = rows.filter((r): r is DraftAccuracy & { caseId: string; seconds: number } => !("error" in r));
  const result = {
    runAt: new Date().toISOString(),
    models: [process.env.GEMINI_MODEL || "default", process.env.GEMINI_FALLBACK_MODEL || "default fallback"],
    sources: rows.length,
    failed: rows.length - scored.length,
    summary: summarise(scored),
    cases: rows,
  };
  writeFileSync(OUT, JSON.stringify(result, null, 2) + "\n");
  console.log(JSON.stringify(result.summary));
});
