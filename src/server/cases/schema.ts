import "server-only";
import { z } from "zod";

// Where a number came from: document + slide (as printed) + PDF page.
// A "web" source (a news report quoting official data) has no slides: slide and pdfPage are both 1
// for its first article and so on, matching the [page N] markers in its transcription.
export const SourceSchema = z.object({
  kind: z.enum(["pdf", "web"]).optional(),
  doc: z.string().min(1),
  url: z.url(),
  slide: z.number().int().positive(),
  pdfPage: z.number().int().positive(),
});

export const ExhibitSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  // Private: topics that make a question "relevant" to this exhibit (guides the AI).
  unlockTopics: z.array(z.string()).min(1),
  columns: z.array(z.string()).min(2),
  rows: z.array(z.array(z.union([z.string(), z.number()]))).min(1),
  unit: z.string(),
  note: z.string().optional(),
  source: SourceSchema,
});

export const CheckpointSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  unit: z.enum(["%", "cr"]),
  // Exhibits the candidate needs for this calculation; shared when the question is asked.
  exhibitIds: z.array(z.string()).min(1),
  // Private: the right answer and how far off still counts as right.
  answer: z.number(),
  tolerance: z.number().positive(),
  workedAnswer: z.string().min(1),
});

export const CaseSeedSchema = z.object({
  // Used in the URL: lowercase letters, digits and single hyphens.
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase letters, digits and hyphens (e.g. tata-motors-q2-fy27)"),
  title: z.string().min(1),
  company: z.string().min(1),
  caseType: z.string().min(1),
  // Public picker data. Easy = one clear driver and simple maths; Medium = two drivers or a mix effect;
  // Hard = multi-layer P&L walk or strategy judgement with base effects.
  difficulty: z.enum(["Easy", "Medium", "Hard"]).default("Medium"),
  // Date the case went live (YYYY-MM-DD). Factory cases get it when published.
  publishedOn: z.iso.date().optional(),
  prompt: z.string().min(1),
  timerMinutes: z.number().int().positive(),
  exhibits: z.array(ExhibitSchema).min(1),
  checkpoints: z.array(CheckpointSchema).min(1),
  // ---- Private answer key: must never reach the browser before the case is done ----
  rootCause: z.string().min(1),
  rootCauseLeakPhrases: z.array(z.string().min(1)).min(1),
  idealStructure: z.array(z.string()).min(1),
  rubric: z.array(z.string()).min(1),
  modelAnswer: z.string().min(1),
});

export type Source = z.infer<typeof SourceSchema>;
export type Exhibit = z.infer<typeof ExhibitSchema>;
export type Checkpoint = z.infer<typeof CheckpointSchema>;
export type CaseSeed = z.infer<typeof CaseSeedSchema>;
