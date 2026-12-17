import "server-only";
import { z } from "zod";
import { CaseSeedSchema } from "@/server/cases/schema";
import type { AiProvider } from "@/server/ai/types";
import { AiUnavailableError, isQuotaError } from "@/server/ai/errors";

export type DraftInput = { sourceDoc: string; sourceUrl: string; sourceText: string };

// The JSON Schema keywords Gemini's structured output accepts; everything else is dropped.
const ALLOWED = new Set([
  "type", "title", "description", "enum", "items", "prefixItems", "minItems", "maxItems",
  "minimum", "maximum", "anyOf", "oneOf", "properties", "additionalProperties", "required", "$defs", "$ref",
]);

function sanitize(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(sanitize);
  if (!node || typeof node !== "object") return node;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node)) {
    if (!ALLOWED.has(k)) continue;
    // Under "properties" the keys are field names, not keywords: keep them all.
    out[k] = k === "properties" || k === "$defs"
      ? Object.fromEntries(Object.entries(v as object).map(([name, sub]) => [name, sanitize(sub)]))
      : sanitize(v);
  }
  return out;
}

/** The case seed's shape, as a JSON Schema Gemini can follow. */
export function geminiSafeSchema(): object {
  return sanitize(z.toJSONSchema(CaseSeedSchema)) as object;
}

function prompt(input: DraftInput): string {
  return `You turn an Indian listed company's published results into a consulting case interview "seed" (JSON).

SOURCE DOCUMENT: ${input.sourceDoc}
SOURCE URL: ${input.sourceUrl}
The source text below contains page markers like "[page 26]". Use them for each exhibit's pdfPage.

RULES (strict):
- Copy every number in an exhibit EXACTLY as it appears in the source text. Never round, convert, estimate or invent a number. If a number isn't in the source, leave it out.
- Each exhibit uses numbers from ONE page: set source.pdfPage to that page's marker, source.slide to the slide/page number printed in the document if visible (otherwise the same as pdfPage), source.doc and source.url to the values above.
- 3 to 4 exhibits, each a small table (columns + rows) answering one kind of question; unlockTopics are the words a candidate would use when asking for it.
- id: lowercase-hyphenated, company + period, e.g. "tata-motors-q2-fy27". caseType: e.g. "Profitability", "Growth", "Market entry".
- prompt: what the interviewer says to open the case, stating the business problem using 1-2 headline numbers.
- rootCause: the real answer supported by the exhibits. rootCauseLeakPhrases: 3-5 short phrases that would give the answer away.
- checkpoints: 2 maths questions answerable ONLY from exhibit numbers; answer is the exact computed result; tolerance allows rounding; unit "%" or "cr" (₹ crore); exhibitIds lists the exhibits needed; workedAnswer shows the calculation.
- idealStructure, rubric (5 lines: Structure, Hypothesis, Maths, Chart reading, Synthesis), modelAnswer (answer first, reasons with numbers, next steps).
- timerMinutes: 25.

SOURCE TEXT:
${input.sourceText}`;
}

/** Asks the AI for a draft seed. Returns pretty JSON text for the editor (the server validates it separately). */
export async function draftCase(input: DraftInput, ai: AiProvider): Promise<string> {
  let quota = false;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await ai.generateJson({
        system: prompt(input),
        messages: [{ role: "user", text: "Draft the case seed now." }],
        jsonSchema: geminiSafeSchema(),
      });
      const draft = JSON.parse(raw);
      if (!draft || typeof draft !== "object") continue;
      // The admin's document name and URL win over whatever the AI wrote.
      if (Array.isArray(draft.exhibits)) {
        for (const ex of draft.exhibits) {
          if (ex && typeof ex === "object") ex.source = { ...(ex.source ?? {}), doc: input.sourceDoc, url: input.sourceUrl };
        }
      }
      return JSON.stringify(draft, null, 2);
    } catch (err) {
      quota = quota || isQuotaError(err);
      console.warn("[livecase] case draft attempt failed", { attempt, err: String(err).slice(0, 300) });
    }
  }
  throw new AiUnavailableError(quota ? "quota" : "busy");
}
