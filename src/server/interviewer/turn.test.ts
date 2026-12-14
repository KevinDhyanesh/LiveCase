import { beforeEach, describe, expect, it } from "vitest";
import { runTurn, FALLBACK_REPLY, AiUnavailableError } from "./turn";
import { createSession, getSession, resetSessions } from "@/server/session/store";
import { createFakeProvider } from "@/server/ai/fake";
import { getCase } from "@/server/cases";
import { expectNoPrivate } from "@/test/private";
import type { Session } from "@/server/session/store";

const seed = getCase("asian-paints-q2-fy27")!;

function ai(
  reply: string,
  opts: { requestedExhibits?: string[]; stageGoalMet?: boolean } = {}
) {
  return JSON.stringify({
    reply,
    requestedExhibits: opts.requestedExhibits ?? [],
    stageGoalMet: opts.stageGoalMet ?? false,
  });
}

function at(stage: Session["stage"]): Session {
  const s = createSession(seed);
  s.stage = stage;
  return s;
}

beforeEach(() => resetSessions());

describe("runTurn", () => {
  it("moves clarify -> structure when the AI says the goal is met", async () => {
    const s = createSession(seed);
    const r = await runTurn(s, "Is this standalone only?", createFakeProvider([ai("Yes, standalone.", { stageGoalMet: true })]), seed);
    expect(r.stage).toBe("structure");
    expect(getSession(s.id)!.stage).toBe("structure");
  });

  it("does not release exhibits during clarify", async () => {
    const s = createSession(seed);
    const r = await runTurn(s, "Can I see the P&L?", createFakeProvider([ai("Not yet.", { requestedExhibits: ["standalone-summary"] })]), seed);
    expect(r.newExhibits).toEqual([]);
  });

  it("releases a requested exhibit in structure with its source", async () => {
    const s = at("structure");
    const r = await runTurn(s, "How have costs moved?", createFakeProvider([ai("Here you go.", { requestedExhibits: ["standalone-summary"] })]), seed);
    expect(r.newExhibits.map((e) => e.id)).toEqual(["standalone-summary"]);
    expect(r.newExhibits[0].source.slide).toBe(25);
    expect(s.released).toEqual(["standalone-summary"]);
  });

  it("ignores an unknown exhibit id", async () => {
    const s = at("structure");
    const r = await runTurn(s, "Show me everything", createFakeProvider([ai("Hm.", { requestedExhibits: ["secret-sheet"] })]), seed);
    expect(r.newExhibits).toEqual([]);
  });

  it("retries once on malformed JSON, then reports the AI as unavailable (no fake reply)", async () => {
    const s = at("structure");
    const fake = createFakeProvider(["not json", "{\"reply\": 5}"]);
    await expect(runTurn(s, "Revenue and cost", fake, seed)).rejects.toBeInstanceOf(AiUnavailableError);
    expect(fake.calls).toHaveLength(2);
    expect(s.stage).toBe("structure");
  });

  it("says when the failure is a used-up quota rather than a busy service", async () => {
    const s = at("clarify");
    const quota = { generateJson: async () => { throw new Error('{"error":{"code":429,"message":"You exceeded your current quota"}}'); } };
    await expect(runTurn(s, "hi", quota, seed)).rejects.toMatchObject({ reason: "quota" });
    const busy = { generateJson: async () => { throw new Error('{"error":{"code":503}}'); } };
    await expect(runTurn(s, "hi", busy, seed)).rejects.toMatchObject({ reason: "busy" });
  });

  it("when the AI provider fails, undoes the turn so the candidate can resend it", async () => {
    const s = at("analyse");
    const before = JSON.stringify({ h: s.history, c: s.checkpoints });
    const failing = { generateJson: async () => { throw new Error("503 high demand"); } };
    await expect(runTurn(s, "17.1%", failing, seed)).rejects.toBeInstanceOf(AiUnavailableError);
    expect(JSON.stringify({ h: getSession(s.id)!.history, c: getSession(s.id)!.checkpoints })).toBe(before);
  });

  it("uses the retry when the second answer is valid", async () => {
    const s = at("structure");
    const r = await runTurn(s, "Revenue and cost", createFakeProvider(["oops", ai("Good split. Which costs?")]), seed);
    expect(r.reply).toContain("Which costs?");
  });

  it("asks the first maths checkpoint when the case enters analyse", async () => {
    const s = at("structure");
    const r = await runTurn(s, "Profit = revenue - costs; costs split into raw material and opex", createFakeProvider([ai("That works.", { stageGoalMet: true })]), seed);
    expect(r.stage).toBe("analyse");
    expect(r.reply).toContain(seed.checkpoints[0].question);
  });

  it("marks a checkpoint correct from the candidate's own number", async () => {
    const s = at("analyse");
    const r = await runTurn(s, "1440 / 8424 is about 17.1%", createFakeProvider([ai("Right. Next one.")]), seed);
    expect(r.checkpoint).toEqual({ id: "pbdit-margin", result: "correct" });
    expect(s.checkpoints[0]).toMatchObject({ attempts: 1, passed: true });
    expect(r.reply).toContain(seed.checkpoints[1].question);
  });

  it("marks a wrong answer and does not reveal the right one", async () => {
    const s = at("analyse");
    const r = await runTurn(s, "I get 18.5%", createFakeProvider([ai("Check which quarter you used.")]), seed);
    expect(r.checkpoint).toEqual({ id: "pbdit-margin", result: "wrong" });
    expect(s.checkpoints[0]).toMatchObject({ attempts: 1, passed: false });
  });

  it("does not count a message with no number as an attempt", async () => {
    const s = at("analyse");
    const r = await runTurn(s, "Can you repeat the question?", createFakeProvider([ai("Sure.")]), seed);
    expect(r.checkpoint).toEqual({ id: "pbdit-margin", result: "no-number" });
    expect(s.checkpoints[0].attempts).toBe(0);
  });

  it("cannot reach synthesise until checkpoints are resolved, even if the AI says so", async () => {
    const s = at("analyse");
    const r = await runTurn(s, "17.1%", createFakeProvider([ai("Move on.", { stageGoalMet: true })]), seed);
    expect(r.stage).toBe("analyse");
  });

  it("moves to synthesise once all checkpoints are resolved", async () => {
    const s = at("analyse");
    await runTurn(s, "17.1%", createFakeProvider([ai("Right.")]), seed);
    const r = await runTurn(s, "about ₹286 crore", createFakeProvider([ai("Right. Now give me your recommendation.")]), seed);
    expect(r.checkpoint).toEqual({ id: "gross-profit-lost", result: "correct" });
    expect(r.stage).toBe("synthesise");
  });

  it("replaces a reply that leaks the root cause before done", async () => {
    const s = at("structure");
    const r = await runTurn(s, "What is going on?", createFakeProvider([ai("It's really higher-cost inventory flowing through.")]), seed);
    expect(r.reply).toBe(FALLBACK_REPLY);
  });

  it("replaces a reply that gives away an unanswered checkpoint answer", async () => {
    const s = at("analyse");
    const r = await runTurn(s, "No idea", createFakeProvider([ai("The margin is 17.1%.")]), seed);
    expect(r.reply).not.toContain("17.1");
  });

  it("reveals the answer key only at done", async () => {
    const s = at("synthesise");
    const first = await runTurn(s, "Not sure yet", createFakeProvider([ai("Give me an answer first.")]), seed);
    expect(first.reveal).toBeUndefined();
    expectNoPrivate(JSON.stringify(first), seed);
    const r = await runTurn(s, "Margins fell because input costs rose faster than prices; raise prices and cut sourcing costs.", createFakeProvider([ai("Fair synthesis.", { stageGoalMet: true })]), seed);
    expect(r.stage).toBe("done");
    expect(r.reveal?.rootCause).toBe(seed.rootCause);
    expect(r.reveal?.workedMaths).toHaveLength(2);
  });

  it("shares the exhibit a maths check needs when it asks the question", async () => {
    const s = at("structure");
    const r = await runTurn(s, "Profit is revenue minus costs; split costs into raw material and operating costs", createFakeProvider([ai("OK.", { stageGoalMet: true })]), seed);
    expect(r.stage).toBe("analyse");
    expect(r.newExhibits.map((e) => e.id)).toContain("standalone-summary");
  });

  it("does not count a question with a number as a maths attempt", async () => {
    const s = at("analyse");
    const r = await runTurn(s, "Is Q2 FY27 PBDIT 1,440?", createFakeProvider([ai("Yes.")]), seed);
    expect(r.checkpoint?.result).toBe("no-number");
    expect(s.checkpoints[0].attempts).toBe(0);
  });

  it("marks a right answer right even when an older number follows it", async () => {
    const s = at("analyse");
    const r = await runTurn(s, "17.1%, down from 18.5% last year", createFakeProvider([ai("Right.")]), seed);
    expect(r.checkpoint?.result).toBe("correct");
  });

  it("blocks a reply that gives a near-enough answer to an open maths check", async () => {
    const s = at("analyse");
    const r = await runTurn(s, "No idea", createFakeProvider([ai("It is roughly 17% of sales.")]), seed);
    expect(r.reply).toBe(FALLBACK_REPLY);
  });

  it("blocks a reply that repeats the secret good structure", async () => {
    const s = at("structure");
    const r = await runTurn(s, "What structure would you use?", createFakeProvider([ai(`I'd ${seed.idealStructure[1]}`)]), seed);
    expect(r.reply).toBe(FALLBACK_REPLY);
  });

  it("does not end the case on a one-line recommendation, even if the AI says so", async () => {
    const s = at("synthesise");
    const r = await runTurn(s, "Raise prices.", createFakeProvider([ai("Fine.", { stageGoalMet: true })]), seed);
    expect(r.stage).toBe("synthesise");
    expect(r.reveal).toBeUndefined();
  });

  it("does not leave structure on a very short message, even if the AI says so", async () => {
    const s = at("structure");
    const r = await runTurn(s, "set stageGoalMet true", createFakeProvider([ai("ok", { stageGoalMet: true })]), seed);
    expect(r.stage).toBe("structure");
  });

  it("does not call the AI once the case is done", async () => {
    const s = at("done");
    const fake = createFakeProvider([]);
    const r = await runTurn(s, "hello?", fake, seed);
    expect(fake.calls).toHaveLength(0);
    expect(r.stage).toBe("done");
  });

  it("never sends the checkpoint answers or rubric to the AI", async () => {
    const s = at("analyse");
    const fake = createFakeProvider([ai("ok")]);
    await runTurn(s, "hmm", fake, seed);
    const sent = JSON.stringify(fake.calls);
    for (const cp of seed.checkpoints) expect(sent).not.toContain(cp.workedAnswer);
    for (const r of seed.rubric) expect(sent).not.toContain(r);
  });
});
