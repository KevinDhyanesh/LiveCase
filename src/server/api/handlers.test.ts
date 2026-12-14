import { beforeEach, describe, expect, it } from "vitest";
import { getScorecard, postMessage, startSession, MAX_MESSAGE_CHARS } from "./handlers";
import { getSession, resetSessions } from "@/server/session/store";
import { createFakeProvider } from "@/server/ai/fake";
import { getCase } from "@/server/cases";
import { expectNoPrivate } from "@/test/private";

const seed = getCase("asian-paints-q2-fy27")!;
const ai = (reply: string, o: { requestedExhibits?: string[]; stageGoalMet?: boolean } = {}) =>
  JSON.stringify({ reply, requestedExhibits: o.requestedExhibits ?? [], stageGoalMet: o.stageGoalMet ?? false });

async function start() {
  const res = startSession({ caseId: seed.id });
  return (await res.json()) as { sessionId: string };
}

beforeEach(() => resetSessions());

describe("startSession", () => {
  it("404s for an unknown case", () => {
    expect(startSession({ caseId: "nope" }).status).toBe(404);
  });

  it("400s for a bad body", () => {
    expect(startSession(null).status).toBe(400);
  });

  it("returns the public case and opening, with no answer key", async () => {
    const res = startSession({ caseId: seed.id });
    expect(res.status).toBe(201);
    const text = await res.text();
    expectNoPrivate(text, seed);
    const body = JSON.parse(text);
    expect(body.stage).toBe("clarify");
    expect(body.opening).toBe(seed.prompt);
  });
});

describe("postMessage", () => {
  it("400s for an empty message", async () => {
    const { sessionId } = await start();
    expect((await postMessage(sessionId, { text: "   " }, createFakeProvider([]))).status).toBe(400);
  });

  it("400s for a message over the limit", async () => {
    const { sessionId } = await start();
    const text = "x".repeat(MAX_MESSAGE_CHARS + 1);
    expect((await postMessage(sessionId, { text }, createFakeProvider([]))).status).toBe(400);
  });

  it("404s for an unknown session, telling the user to start again", async () => {
    const res = await postMessage("missing", { text: "hi" }, createFakeProvider([]));
    expect(res.status).toBe(404);
    expect((await res.json()).error).toMatch(/start a new case/i);
  });

  it("503s with a clear message when no AI is configured", async () => {
    const { sessionId } = await start();
    const res = await postMessage(sessionId, { text: "hi" }, null);
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/GEMINI_API_KEY/);
  });

  it("503s with a 'busy, try again' message when the AI provider fails", async () => {
    const { sessionId } = await start();
    const failing = { generateJson: async () => { throw new Error("503 high demand"); } };
    const res = await postMessage(sessionId, { text: "What does PBDIT include?" }, failing);
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/try again/i);
  });

  it("explains a used-up Gemini quota and how to switch model", async () => {
    const { sessionId } = await start();
    const quota = { generateJson: async () => { throw new Error("429 You exceeded your current quota"); } };
    const res = await postMessage(sessionId, { text: "hi" }, quota);
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/GEMINI_MODEL/);
  });

  it("plays a full case without leaking the answer key before the end", async () => {
    const { sessionId } = await start();
    const script: [string, string][] = [
      ["Is this standalone, and is the goal to restore margins?", ai("Yes to both.", { stageGoalMet: true })],
      ["Profit = revenue - costs. Costs: raw material, then employee, ads, other. How have costs moved?", ai("Good. Sharing the financials.", { requestedExhibits: ["standalone-summary", "gross-margin-trend"], stageGoalMet: true })],
      ["17.1%", ai("Correct.")],
      ["About â‚¹286 crore", ai("Correct.")],
    ];
    for (const [text, reply] of script) {
      const res = await postMessage(sessionId, { text }, createFakeProvider([reply]));
      expect(res.status).toBe(200);
      expectNoPrivate(await res.text(), seed);
    }
    const last = await postMessage(
      sessionId,
      { text: "Input costs rose faster than prices; keep pricing up and cut sourcing costs." },
      createFakeProvider([ai("Fair.", { stageGoalMet: true })])
    );
    const body = await last.json();
    expect(body.stage).toBe("done");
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
    expect((await getScorecard("missing", createFakeProvider([]))).status).toBe(404);
  });

  it("409s before the case is done", async () => {
    const { sessionId } = await start();
    expect((await getScorecard(sessionId, createFakeProvider([card]))).status).toBe(409);
  });

  it("503s when the AI is not set up or fails", async () => {
    const { sessionId } = await start();
    getSession(sessionId)!.stage = "done";
    expect((await getScorecard(sessionId, null)).status).toBe(503);
    expect((await getScorecard(sessionId, createFakeProvider(["x", "y"]))).status).toBe(503);
  });

  it("builds once at done, then serves the cached scorecard without calling the AI", async () => {
    const { sessionId } = await start();
    getSession(sessionId)!.stage = "done";
    const ai = createFakeProvider([card]);
    const first = await getScorecard(sessionId, ai);
    expect(first.status).toBe(200);
    const body = await first.json();
    expect(body.skills).toHaveLength(5);
    const again = await getScorecard(sessionId, ai);
    expect(again.status).toBe(200);
    expect(ai.calls).toHaveLength(1);
  });
});
