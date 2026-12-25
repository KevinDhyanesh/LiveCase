import { beforeEach, describe, expect, it } from "vitest";
import {
  getProgress,
  getScorecard,
  getSessionState,
  getShareCard,
  listPickerCases,
  listHistory,
  postMessage,
  startSession,
  MAX_MESSAGE_CHARS,
  MAX_SESSIONS_PER_DAY,
  MAX_SITE_SESSIONS_PER_DAY,
  MAX_TURNS_PER_SESSION,
  type Ctx,
} from "./handlers";
import { createMemoryRepository } from "@/server/session/store";
import { SessionConflictError } from "@/server/session/types";
import { createCodeCatalog } from "@/server/cases/catalog";
import { createFakeProvider } from "@/server/ai/fake";
import type { AiProvider } from "@/server/ai/types";
import { getCase, listCases } from "@/server/cases";
import { expectNoPrivate } from "@/test/private";

const seed = getCase("asian-paints-q2-fy27")!;
const ai = (reply: string, o: { requestedExhibits?: string[]; stageGoalMet?: boolean } = {}) =>
  JSON.stringify({ reply, requestedExhibits: o.requestedExhibits ?? [], stageGoalMet: o.stageGoalMet ?? false });
const failing: AiProvider = { generateJson: async () => { throw new Error("503 high demand"); } };

let repo: ReturnType<typeof createMemoryRepository>;
const ctx = (provider: AiProvider | null = createFakeProvider([]), userId: string | null = "user-1"): Ctx => ({
  repo,
  cases: createCodeCatalog(),
  ai: provider,
  userId,
});

async function start(c: Ctx = ctx()) {
  const res = await startSession({ caseId: seed.id }, c);
  return (await res.json()) as { sessionId: string };
}

async function update(sessionId: string, change: (s: NonNullable<Awaited<ReturnType<typeof repo.get>>>) => void) {
  const s = (await repo.get(sessionId))!;
  change(s);
  await repo.save(s);
}

beforeEach(() => {
  repo = createMemoryRepository();
});

describe("auth", () => {
  it("401s every endpoint when signed out", async () => {
    const out = ctx(createFakeProvider([]), null);
    expect((await startSession({ caseId: seed.id }, out)).status).toBe(401);
    expect((await postMessage("x", { text: "hi" }, out)).status).toBe(401);
    expect((await getScorecard("x", out)).status).toBe(401);
    expect((await getSessionState("x", out)).status).toBe(401);
    expect((await listHistory(out)).status).toBe(401);
  });

  it("treats someone else's session as not found", async () => {
    const { sessionId } = await start();
    const other = ctx(createFakeProvider([ai("hi")]), "user-2");
    expect((await postMessage(sessionId, { text: "hi" }, other)).status).toBe(404);
    expect((await getSessionState(sessionId, other)).status).toBe(404);
    expect((await getScorecard(sessionId, other)).status).toBe(404);
  });
});

describe("startSession", () => {
  it("404s for an unknown case", async () => {
    expect((await startSession({ caseId: "nope" }, ctx())).status).toBe(404);
  });

  it("400s for a bad body", async () => {
    expect((await startSession(null, ctx())).status).toBe(400);
  });

  it("saves a new session and returns the public case, with no answer key", async () => {
    const res = await startSession({ caseId: seed.id }, ctx());
    expect(res.status).toBe(201);
    const text = await res.text();
    expectNoPrivate(text, seed);
    const body = JSON.parse(text);
    expect(body.stage).toBe("clarify");
    expect(body.opening).toBe(seed.prompt);
    expect(repo.size()).toBe(1);
  });

  it("429s once a user has started the daily limit of cases", async () => {
    for (let i = 0; i < MAX_SESSIONS_PER_DAY; i++) expect((await startSession({ caseId: seed.id }, ctx())).status).toBe(201);
    const res = await startSession({ caseId: seed.id }, ctx());
    expect(res.status).toBe(429);
    expect((await res.json()).error).toMatch(/tomorrow/i);
    // another user is unaffected
    expect((await startSession({ caseId: seed.id }, ctx(createFakeProvider([]), "user-2"))).status).toBe(201);
  });

  it("429s for everyone once the whole site hits its daily case limit", async () => {
    for (let i = 0; i < MAX_SITE_SESSIONS_PER_DAY; i++)
      await repo.create(`guest-${i}`, seed.id, { role: "model", text: seed.prompt }, []);
    const res = await startSession({ caseId: seed.id }, ctx(createFakeProvider([]), "fresh-guest"));
    expect(res.status).toBe(429);
    expect((await res.json()).error).toMatch(/busy/i);
  });
});

describe("postMessage limits", () => {
  it("429s once a case has used its message limit, without calling the AI", async () => {
    const { sessionId } = await start();
    await update(sessionId, (s) => {
      for (let i = 0; i < MAX_TURNS_PER_SESSION; i++) s.history.push({ role: "user", text: "q" }, { role: "model", text: "a" });
    });
    const res = await postMessage(sessionId, { text: "one more" }, ctx(failing));
    expect(res.status).toBe(429);
  });
});

describe("postMessage", () => {
  it("400s for an empty message", async () => {
    const { sessionId } = await start();
    expect((await postMessage(sessionId, { text: "   " }, ctx())).status).toBe(400);
  });

  it("400s for a message over the limit", async () => {
    const { sessionId } = await start();
    const text = "x".repeat(MAX_MESSAGE_CHARS + 1);
    expect((await postMessage(sessionId, { text }, ctx())).status).toBe(400);
  });

  it("404s for an unknown session, telling the user to start again", async () => {
    const res = await postMessage("missing", { text: "hi" }, ctx());
    expect(res.status).toBe(404);
    expect((await res.json()).error).toMatch(/start a new case/i);
  });

  it("503s with a clear message when no AI is configured", async () => {
    const { sessionId } = await start();
    const res = await postMessage(sessionId, { text: "hi" }, ctx(null));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/GEMINI_API_KEY/);
  });

  it("503s with 'try again' when the AI fails, and saves nothing", async () => {
    const { sessionId } = await start();
    const res = await postMessage(sessionId, { text: "What does PBDIT include?" }, ctx(failing));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/try again/i);
    expect((await repo.get(sessionId))!.history).toHaveLength(1);
  });

  it("explains a used-up Gemini quota and how to switch model", async () => {
    const { sessionId } = await start();
    const quota = { generateJson: async () => { throw new Error("429 You exceeded your current quota"); } };
    const res = await postMessage(sessionId, { text: "hi" }, ctx(quota));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/GEMINI_MODEL/);
  });

  it("saves each turn so the case survives a reload", async () => {
    const { sessionId } = await start();
    await postMessage(sessionId, { text: "Is this standalone?" }, ctx(createFakeProvider([ai("Yes.")])));
    const saved = (await repo.get(sessionId))!;
    expect(saved.history.map((m) => m.text)).toEqual([seed.prompt, "Is this standalone?", "Yes."]);
  });

  it("409s, saving nothing, when another tab saved the same case first", async () => {
    const { sessionId } = await start();
    const stale = (await repo.get(sessionId))!;
    await postMessage(sessionId, { text: "First tab" }, ctx(createFakeProvider([ai("Reply one.")])));
    stale.history.push({ role: "user", text: "Second tab" }, { role: "model", text: "Reply two." });
    await expect(repo.save(stale)).rejects.toBeInstanceOf(SessionConflictError);
    expect((await repo.get(sessionId))!.history.map((m) => m.text)).toEqual([seed.prompt, "First tab", "Reply one."]);
  });

  it("returns 409 to the client when the save conflicts", async () => {
    const { sessionId } = await start();
    const conflicting = { ...repo, save: async () => { throw new SessionConflictError(); } };
    const res = await postMessage(sessionId, { text: "hi" }, { repo: conflicting, cases: createCodeCatalog(), ai: createFakeProvider([ai("ok")]), userId: "user-1" });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toMatch(/another tab|reload/i);
  });

  it("plays a full case without leaking the answer key before the end", async () => {
    const { sessionId } = await start();
    const script: [string, string][] = [
      ["Is this standalone, and is the goal to restore margins?", ai("Yes to both.", { stageGoalMet: true })],
      ["Profit = revenue - costs. Costs: raw material, then employee, ads, other. How have costs moved?", ai("Good. Sharing the financials.", { requestedExhibits: ["standalone-summary", "gross-margin-trend"], stageGoalMet: true })],
      ["17.1%", ai("Correct.")],
      ["About ₹286 crore", ai("Correct.")],
    ];
    for (const [text, reply] of script) {
      const res = await postMessage(sessionId, { text }, ctx(createFakeProvider([reply])));
      expect(res.status).toBe(200);
      expectNoPrivate(await res.text(), seed);
      expectNoPrivate(await (await getSessionState(sessionId, ctx())).text(), seed);
    }
    const last = await postMessage(
      sessionId,
      { text: "Input costs rose faster than prices; keep pricing up and cut sourcing costs." },
      ctx(createFakeProvider([ai("Fair.", { stageGoalMet: true })]))
    );
    const body = await last.json();
    expect(body.stage).toBe("done");
    expect(body.reveal.rootCause).toBe(seed.rootCause);
  });
});

describe("getSessionState", () => {
  it("returns what the case room needs to resume, without the answer key", async () => {
    const { sessionId } = await start();
    await update(sessionId, (s) => {
      s.stage = "structure";
      s.released = ["standalone-summary"];
      s.history.push({ role: "user", text: "Can I see the P&L?" });
    });
    const res = await getSessionState(sessionId, ctx());
    expect(res.status).toBe(200);
    const text = await res.text();
    expectNoPrivate(text, seed);
    const body = JSON.parse(text);
    expect(body.stage).toBe("structure");
    expect(body.messages).toEqual([
      { role: "interviewer", text: seed.prompt },
      { role: "candidate", text: "Can I see the P&L?" },
    ]);
    expect(body.exhibits.map((e: { id: string }) => e.id)).toEqual(["standalone-summary"]);
    expect(body.case.id).toBe(seed.id);
    expect(body.reveal).toBeUndefined();
  });

  it("includes the reveal once the case is done", async () => {
    const { sessionId } = await start();
    await update(sessionId, (s) => (s.stage = "done"));
    const body = await (await getSessionState(sessionId, ctx())).json();
    expect(body.reveal.rootCause).toBe(seed.rootCause);
  });
});

describe("getScorecard", () => {
  const card = JSON.stringify({
    skills: [
      { id: "structure", score: 4, quotes: [], feedback: "a" },
      { id: "hypothesis", score: 3, quotes: [], feedback: "b" },
      { id: "chartReading", score: 3, quotes: [], feedback: "c" },
      { id: "synthesis", score: 4, quotes: [], feedback: "d" },
    ],
  });

  it("404s for an unknown session", async () => {
    expect((await getScorecard("missing", ctx())).status).toBe(404);
  });

  it("409s before the case is done", async () => {
    const { sessionId } = await start();
    expect((await getScorecard(sessionId, ctx(createFakeProvider([card])))).status).toBe(409);
  });

  it("503s when the AI is not set up or fails", async () => {
    const { sessionId } = await start();
    await update(sessionId, (s) => (s.stage = "done"));
    expect((await getScorecard(sessionId, ctx(null))).status).toBe(503);
    expect((await getScorecard(sessionId, ctx(createFakeProvider(["x", "y"])))).status).toBe(503);
  });

  it("builds once, saves it, then serves the saved scorecard without calling the AI", async () => {
    const { sessionId } = await start();
    await update(sessionId, (s) => (s.stage = "done"));
    const provider = createFakeProvider([card]);
    const first = await getScorecard(sessionId, ctx(provider));
    expect(first.status).toBe(200);
    expect((await first.json()).skills).toHaveLength(5);
    const again = await getScorecard(sessionId, ctx(provider));
    expect(again.status).toBe(200);
    expect(provider.calls).toHaveLength(1);
  });
});

describe.each(listCases().map((c) => [c.id, c] as const))("full playthrough of %s", (_id, c) => {
  it("reaches the end by solving both maths checks, never leaking the answer key before then", async () => {
    const res = await startSession({ caseId: c.id }, ctx());
    expect(res.status).toBe(201);
    const { sessionId } = (await res.json()) as { sessionId: string };
    const fmt = (cp: (typeof c.checkpoints)[number]) => (cp.unit === "%" ? `${cp.answer}%` : `₹${cp.answer} crore`);
    const script: [string, string][] = [
      ["What exactly is the objective here, and over what time period?", ai("Clear.", { stageGoalMet: true })],
      ["I'd split this into revenue drivers and cost drivers, then check one-offs and segment mix before concluding.", ai("Sharing data.", { requestedExhibits: c.exhibits.map((e) => e.id), stageGoalMet: true })],
      [fmt(c.checkpoints[0]), ai("Correct.")],
      [fmt(c.checkpoints[1]), ai("Correct.")],
    ];
    for (const [text, reply] of script) {
      const turn = await postMessage(sessionId, { text }, ctx(createFakeProvider([reply])));
      expect(turn.status).toBe(200);
      expectNoPrivate(await turn.text(), c);
    }
    const last = await postMessage(
      sessionId,
      { text: "My answer: the main driver is clear from the exhibits, and I'd act on pricing, costs and mix as the next steps." },
      ctx(createFakeProvider([ai("Fair.", { stageGoalMet: true })]))
    );
    const body = await last.json();
    expect(body.stage).toBe("done");
    expect(body.reveal.rootCause).toBe(c.rootCause);
  });
});

describe("listPickerCases", () => {
  it("lists all cases with picker fields only (no prompt, exhibits or answers)", async () => {
    const cases = await listPickerCases(ctx());
    expect(cases).toHaveLength(listCases().length);
    expect(Object.keys(cases[0]).sort()).toEqual(["caseType", "company", "difficulty", "id", "publishedOn", "title"]);
    for (const c of listCases()) expectNoPrivate(JSON.stringify(cases), c);
  });
});

describe("getShareCard", () => {
  const card = JSON.stringify({
    skills: [
      { id: "structure", score: 4, quotes: ["split costs into raw material"], feedback: "secret-ish feedback" },
      { id: "hypothesis", score: 3, quotes: [], feedback: "b" },
      { id: "chartReading", score: 3, quotes: [], feedback: "c" },
      { id: "synthesis", score: 4, quotes: [], feedback: "d" },
    ],
  });

  it("is only for the signed-in owner, and only after the scorecard exists", async () => {
    const { sessionId } = await start();
    expect(((await getShareCard(sessionId, ctx(createFakeProvider([]), null))) as Response).status).toBe(401);
    expect(((await getShareCard(sessionId, ctx(createFakeProvider([]), "user-2"))) as Response).status).toBe(404);
    expect(((await getShareCard(sessionId, ctx())) as Response).status).toBe(409);
  });

  it("returns only scores and the case name: no quotes, feedback or answer key", async () => {
    const { sessionId } = await start();
    await update(sessionId, (s) => (s.stage = "done"));
    await getScorecard(sessionId, ctx(createFakeProvider([card])));
    const share = await getShareCard(sessionId, ctx());
    expect(share).not.toBeInstanceOf(Response);
    const text = JSON.stringify(share);
    expect(text).toContain(seed.title);
    expect(text).not.toContain("secret-ish feedback");
    expect(text).not.toContain("split costs");
    expectNoPrivate(text, seed);
    expect((share as { skills: unknown[] }).skills).toHaveLength(5);
  });
});

describe("getProgress", () => {
  const card = JSON.stringify({
    skills: [
      { id: "structure", score: 4, quotes: [], feedback: "a" },
      { id: "hypothesis", score: 2, quotes: [], feedback: "b" },
      { id: "chartReading", score: 3, quotes: [], feedback: "c" },
      { id: "synthesis", score: 4, quotes: [], feedback: "d" },
    ],
  });

  it("401s when signed out", async () => {
    expect((await getProgress(ctx(createFakeProvider([]), null))).status).toBe(401);
  });

  it("shows an empty history and a first drill for a new user", async () => {
    const body = await (await getProgress(ctx())).json();
    expect(body.history).toEqual([]);
    expect(body.weakestSkill).toBeNull();
    expect(body.nextDrill.case.difficulty).toBe("Easy");
  });

  it("reports scored cases, the weakest skill and a next drill the user hasn't played", async () => {
    const { sessionId } = await start();
    await update(sessionId, (s) => (s.stage = "done"));
    await getScorecard(sessionId, ctx(createFakeProvider([card])));
    const body = await (await getProgress(ctx())).json();
    expect(body.history).toHaveLength(1);
    expect(body.history[0].caseTitle).toBe(seed.title);
    expect(body.weakestSkill.id).toBe("maths"); // never attempted -> 1
    expect(body.nextDrill.caseId).not.toBe(seed.id);
  });

  it("only counts the signed-in user's scores", async () => {
    const { sessionId } = await start(ctx(createFakeProvider([]), "user-2"));
    await update(sessionId, (s) => (s.stage = "done"));
    await getScorecard(sessionId, ctx(createFakeProvider([card]), "user-2"));
    expect((await (await getProgress(ctx())).json()).history).toEqual([]);
  });
});

describe("listHistory", () => {
  it("lists only the signed-in user's cases with titles and scores", async () => {
    const mine = await start();
    await start(ctx(createFakeProvider([]), "user-2"));
    const body = await (await listHistory(ctx())).json();
    expect(body.sessions).toHaveLength(1);
    expect(body.sessions[0]).toMatchObject({ id: mine.sessionId, caseTitle: seed.title, stage: "clarify", overall: null });
  });
});
