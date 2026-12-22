import "server-only";
import { z } from "zod";
import { getCase } from "@/server/cases";
import type { AiProvider } from "@/server/ai/types";
import { AiUnavailableError } from "@/server/ai/errors";
import { pageMarkers, validateDraft } from "./checks";
import { draftCase } from "./draft";
import { measureDraft } from "./accuracy";
import { CaseIdTakenError, type FactoryRepository } from "./types";

export type FactoryCtx = {
  factory: FactoryRepository;
  ai: AiProvider | null;
  user: { id: string; isAdmin: boolean } | null;
};

const error = (status: number, message: string) => Response.json({ error: message }, { status });
// Non-admins get a plain 404, so the factory's existence isn't advertised.
const hidden = () => error(404, "Not found.");

export const MAX_SOURCE_CHARS = 60_000;
const NewDraftBody = z.object({
  sourceDoc: z.string().trim().min(3, "Give the document a name.").max(300),
  sourceUrl: z.url("The source link must be a full URL (https://…)."),
  sourceText: z
    .string()
    .min(200, "Paste more of the report (at least 200 characters).")
    .max(MAX_SOURCE_CHARS, `Keep the pasted text under ${MAX_SOURCE_CHARS.toLocaleString("en-IN")} characters.`),
});
const SaveBody = z.object({ seedJson: z.string().max(200_000) });

export async function listDrafts(ctx: FactoryCtx): Promise<Response> {
  if (!ctx.user?.isAdmin) return hidden();
  return Response.json({ drafts: await ctx.factory.list() });
}

export async function createDraft(body: unknown, ctx: FactoryCtx): Promise<Response> {
  if (!ctx.user?.isAdmin) return hidden();
  const parsed = NewDraftBody.safeParse(body);
  if (!parsed.success) return error(400, parsed.error.issues[0].message);
  if (!pageMarkers(parsed.data.sourceText).size)
    return error(400, 'Add page markers like "[page 26]" before the text from each page, so every number can be traced.');
  if (!ctx.ai) return error(503, "The AI is not set up. Add GEMINI_API_KEY to .env.local and restart.");

  try {
    const seedJson = await draftCase(parsed.data, ctx.ai);
    // Score the AI's raw output now, before any human edit, so accuracy tracking measures the model.
    const aiAccuracy = measureDraft(seedJson, parsed.data.sourceText);
    const draft = await ctx.factory.create({ ...parsed.data, seedJson, createdBy: ctx.user.id, aiAccuracy });
    return Response.json({ id: draft.id, check: validateDraft(seedJson, draft.sourceText) }, { status: 201 });
  } catch (err) {
    if (err instanceof AiUnavailableError)
      return error(503, err.reason === "quota"
        ? "The AI's free limit is used up for now. Wait a minute and try again."
        : "The AI didn't answer (Gemini is busy). Try again in a few seconds.");
    console.error("[livecase] create draft failed", { err });
    return error(500, "Could not create the draft. Please try again.");
  }
}

export async function getDraft(id: string, ctx: FactoryCtx): Promise<Response> {
  if (!ctx.user?.isAdmin) return hidden();
  const draft = await ctx.factory.get(id);
  if (!draft) return error(404, "That draft doesn't exist.");
  return Response.json({ draft, check: validateDraft(draft.seedJson, draft.sourceText) });
}

export async function saveDraft(id: string, body: unknown, ctx: FactoryCtx): Promise<Response> {
  if (!ctx.user?.isAdmin) return hidden();
  const parsed = SaveBody.safeParse(body);
  if (!parsed.success) return error(400, "Send { seedJson }.");
  const draft = await ctx.factory.get(id);
  if (!draft) return error(404, "That draft doesn't exist.");
  if (draft.status === "published") return error(409, "This case is published and can't be edited here.");
  await ctx.factory.saveJson(id, parsed.data.seedJson);
  return Response.json({ check: validateDraft(parsed.data.seedJson, draft.sourceText) });
}

export async function publishDraft(id: string, ctx: FactoryCtx): Promise<Response> {
  if (!ctx.user?.isAdmin) return hidden();
  const draft = await ctx.factory.get(id);
  if (!draft) return error(404, "That draft doesn't exist.");
  if (draft.status === "published") return error(409, "This case is already published.");

  const check = validateDraft(draft.seedJson, draft.sourceText);
  if (!check.publishable || !check.seed)
    return Response.json({ error: "Fix the problems listed before publishing.", check }, { status: 422 });
  if (getCase(check.seed.id))
    return error(409, `"${check.seed.id}" is a hand-built case. Choose a different id.`);

  try {
    // The publish date drives the picker's "new this week" row.
    await ctx.factory.publish(id, { ...check.seed, publishedOn: new Date().toISOString().slice(0, 10) });
    return Response.json({ caseId: check.seed.id, url: `/case/${check.seed.id}` });
  } catch (err) {
    if (err instanceof CaseIdTakenError)
      return error(409, `A published case already uses the id "${err.caseId}". Choose a different id.`);
    console.error("[livecase] publish failed", { id, err });
    return error(500, "Could not publish. Please try again.");
  }
}
