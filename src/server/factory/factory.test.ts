import { beforeEach, describe, expect, it } from "vitest";
import { draftCase, geminiSafeSchema } from "./draft";
import { createDraft, getDraft, listDrafts, publishDraft, saveDraft, type FactoryCtx } from "./handlers";
import { createMemoryFactory } from "./memory";
import { createFakeProvider } from "@/server/ai/fake";
import { AiUnavailableError } from "@/server/ai/errors";
import { getCase } from "@/server/cases";
import type { AiProvider } from "@/server/ai/types";

const base = getCase("asian-paints-q2-fy27")!;
// A "new" case built from the Asian Paints numbers, with a different id.
const NEW_SEED = { ...structuredClone(base), id: "asian-paints-test", title: "Test case" };
const SOURCE = `[page 15] Decorative volume growth: 7.1% -0.5% 1.6% 1.8% 3.9% 10.9% 7.9% 12.4% 9.0% 6.4%; value 14.5%.
[page 25] Gross margin: 41.0% 43.0% 44.9% 43.2% 43.7% 44.9% 45.6% 43.8% 40.3%
[page 26] Net sales 7,336 8,424 (14.8%). Gross contribution 3,227 3,426 (6%). PBDIT 1,360 1,440 (5.9%). PAT 956 1,096 (14.6%).
`.repeat(2);
const INPUT = { sourceDoc: "Test deck", sourceUrl: "https://example.com/deck.pdf", sourceText: SOURCE };

let factory: ReturnType<typeof createMemoryFactory>;
const admin = { id: "admin-1", isAdmin: true };
const ctx = (ai: AiProvider | null = createFakeProvider([]), user: FactoryCtx["user"] = admin): FactoryCtx => ({ factory, ai, user });

beforeEach(() => {
  factory = createMemoryFactory();
});

describe("geminiSafeSchema", () => {
  it("drops JSON Schema keywords Gemini doesn't support", () => {
    const s = JSON.stringify(geminiSafeSchema());
    expect(s).not.toContain('"pattern"');
    expect(s).not.toContain('"$schema"');
    expect(s).toContain('"rootCause"');
  });
});

describe("draftCase", () => {
  it("sends the source text and returns pretty JSON with the admin's document name and URL on every exhibit", async () => {
    const ai = createFakeProvider([JSON.stringify({ ...NEW_SEED, exhibits: NEW_SEED.exhibits.map((e) => ({ ...e, source: { ...e.source, doc: "AI made this up", url: "https://wrong.example" } })) })]);
    const json = await draftCase(INPUT, ai);
    expect(JSON.stringify(ai.calls[0])).toContain("[page 26]");
    const out = JSON.parse(json);
    expect(out.exhibits.every((e: { source: { doc: string; url: string } }) => e.source.doc === "Test deck" && e.source.url === INPUT.sourceUrl)).toBe(true);
    expect(json).toContain("\n  ");
  });

  it("retries once, then throws AiUnavailableError", async () => {
    await expect(draftCase(INPUT, createFakeProvider(["nope", "nope"]))).rejects.toBeInstanceOf(AiUnavailableError);
  });
});

describe("factory handlers: access", () => {
  it("hides every endpoint (404) from signed-out users and non-admins", async () => {
    for (const user of [null, { id: "u", isAdmin: false }]) {
      const c = ctx(createFakeProvider([]), user);
      expect((await listDrafts(c)).status).toBe(404);
      expect((await createDraft(INPUT, c)).status).toBe(404);
      expect((await getDraft("x", c)).status).toBe(404);
      expect((await saveDraft("x", { seedJson: "{}" }, c)).status).toBe(404);
      expect((await publishDraft("x", c)).status).toBe(404);
    }
  });
});

describe("factory handlers: drafting and publishing", () => {
  async function newDraft() {
    const res = await createDraft(INPUT, ctx(createFakeProvider([JSON.stringify(NEW_SEED)])));
    expect(res.status).toBe(201);
    return (await res.json()) as { id: string; check: { publishable: boolean } };
  }

  it("scores the AI's first draft for accuracy and keeps the score", async () => {
    const { id } = await newDraft();
    const stored = await factory.get(id);
    expect(stored?.aiAccuracy?.valid).toBe(true);
    expect(stored?.aiAccuracy?.numbers.total).toBeGreaterThan(0);
    const [summary] = await factory.list();
    expect(summary.aiAccuracy).toEqual(stored?.aiAccuracy);
  });

  it("rejects source text that is too short or has no page markers", async () => {
    expect((await createDraft({ ...INPUT, sourceText: "short" }, ctx())).status).toBe(400);
    expect((await createDraft({ ...INPUT, sourceText: "x ".repeat(300) }, ctx())).status).toBe(400);
    expect((await createDraft({ ...INPUT, sourceUrl: "not a url" }, ctx())).status).toBe(400);
  });

  it("creates a draft and returns its checks", async () => {
    const d = await newDraft();
    expect(d.check.publishable).toBe(true);
    const list = await (await listDrafts(ctx())).json();
    expect(list.drafts[0]).toMatchObject({ id: d.id, status: "draft", title: "Test case" });
  });

  it("503s when the AI is unavailable", async () => {
    expect((await createDraft(INPUT, ctx(null))).status).toBe(503);
  });

  it("saves edits and re-checks them, flagging numbers not in the source", async () => {
    const d = await newDraft();
    const edited = structuredClone(NEW_SEED);
    edited.exhibits[0].rows[0][2] = 9999;
    const res = await saveDraft(d.id, { seedJson: JSON.stringify(edited) }, ctx());
    const body = await res.json();
    expect(body.check.publishable).toBe(false);
    expect(body.check.unmatched).toEqual([{ exhibitId: "standalone-summary", value: "9999" }]);
    const reloaded = await (await getDraft(d.id, ctx())).json();
    expect(reloaded.draft.seedJson).toContain("9999");
  });

  it("refuses to publish a draft with problems", async () => {
    const d = await newDraft();
    await saveDraft(d.id, { seedJson: "{broken" }, ctx());
    const res = await publishDraft(d.id, ctx());
    expect(res.status).toBe(422);
    expect(factory.published.size).toBe(0);
  });

  it("publishes a clean draft and makes it read-only", async () => {
    const d = await newDraft();
    const res = await publishDraft(d.id, ctx());
    expect(res.status).toBe(200);
    expect((await res.json()).caseId).toBe("asian-paints-test");
    expect(factory.published.get("asian-paints-test")?.seed.rootCause).toBe(NEW_SEED.rootCause);
    expect(factory.published.get("asian-paints-test")?.seed.publishedOn).toBe(new Date().toISOString().slice(0, 10));
    expect((await saveDraft(d.id, { seedJson: "{}" }, ctx())).status).toBe(409);
  });

  it("won't publish over a hand-built case or another draft's published case", async () => {
    const d1 = await newDraft();
    await saveDraft(d1.id, { seedJson: JSON.stringify({ ...NEW_SEED, id: "asian-paints-q2-fy27" }) }, ctx());
    expect((await publishDraft(d1.id, ctx())).status).toBe(409);

    const d2 = await newDraft();
    await publishDraft(d2.id, ctx());
    const d3 = await newDraft();
    expect((await publishDraft(d3.id, ctx())).status).toBe(409);
  });

  it("404s for an unknown draft", async () => {
    expect((await getDraft("missing", ctx())).status).toBe(404);
  });
});
