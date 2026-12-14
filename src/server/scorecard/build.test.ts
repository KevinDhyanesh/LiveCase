import { beforeEach, describe, expect, it } from "vitest";
import { buildScorecard } from "./build";
import { AiUnavailableError } from "@/server/ai/errors";
import { createSession, resetSessions, type Session } from "@/server/session/store";
import { createFakeProvider } from "@/server/ai/fake";
import { getCase } from "@/server/cases";

const seed = getCase("asian-paints-q2-fy27")!;

function finished(): Session {
  const s = createSession(seed);
  s.stage = "done";
  s.released = seed.exhibits.map((e) => e.id);
  s.checkpoints = [
    { id: "pbdit-margin", attempts: 1, passed: true },
    { id: "gross-profit-lost", attempts: 2, passed: false },
  ];
  s.history.push(
    { role: "user", text: "Profit is revenue minus costs, and I'd split costs into raw material and operating costs." },
    { role: "model", text: "OK." },
    { role: "user", text: "My hypothesis is that raw material inflation squeezed gross margin." },
    { role: "model", text: "Go on." },
    { role: "user", text: "Margins fell because input costs rose faster than prices, so push pricing and sourcing." }
  );
  return s;
}

const skill = (id: string, score: unknown, quotes: string[] = [], feedback = "Do X better.") => ({ id, score, quotes, feedback });

beforeEach(() => resetSessions());

describe("buildScorecard", () => {
  it("scores maths on the server and ignores the AI's maths score", async () => {
    const ai = createFakeProvider([
      JSON.stringify({ skills: [skill("structure", 4), skill("hypothesis", 4), skill("maths", 5), skill("chartReading", 3), skill("synthesis", 4)] }),
    ]);
    const card = await buildScorecard(seed, finished(), ai);
    expect(card.skills.find((s) => s.id === "maths")!.score).toBe(3); // (5 + 1) / 2
  });

  it("keeps real quotes and drops invented ones", async () => {
    const ai = createFakeProvider([
      JSON.stringify({
        skills: [
          skill("structure", 4, ["split costs into raw material", "I used Porter's five forces"]),
          skill("hypothesis", 4), skill("chartReading", 3), skill("synthesis", 4),
        ],
      }),
    ]);
    const card = await buildScorecard(seed, finished(), ai);
    expect(card.skills.find((s) => s.id === "structure")!.quotes).toEqual(["split costs into raw material"]);
  });

  it("clamps scores to whole numbers from 1 to 5", async () => {
    const ai = createFakeProvider([
      JSON.stringify({ skills: [skill("structure", 7), skill("hypothesis", 0), skill("chartReading", "4"), skill("synthesis", 3.6)] }),
    ]);
    const card = await buildScorecard(seed, finished(), ai);
    const score = (id: string) => card.skills.find((s) => s.id === id)!.score;
    expect([score("structure"), score("hypothesis"), score("chartReading"), score("synthesis")]).toEqual([5, 1, 4, 4]);
  });

  it("gives a missing skill 1 with a clear note", async () => {
    const ai = createFakeProvider([JSON.stringify({ skills: [skill("structure", 4)] })]);
    const card = await buildScorecard(seed, finished(), ai);
    const synth = card.skills.find((s) => s.id === "synthesis")!;
    expect(synth.score).toBe(1);
    expect(synth.feedback).toMatch(/not shown/i);
  });

  it("returns all 5 skills in order, an overall mean, the answer and every source", async () => {
    const ai = createFakeProvider([
      JSON.stringify({ skills: [skill("structure", 4), skill("hypothesis", 4), skill("chartReading", 3), skill("synthesis", 4)] }),
    ]);
    const card = await buildScorecard(seed, finished(), ai);
    expect(card.skills.map((s) => s.id)).toEqual(["structure", "hypothesis", "maths", "chartReading", "synthesis"]);
    expect(card.overall).toBe(3.6); // (4 + 4 + 3 + 3 + 4) / 5
    expect(card.modelAnswer).toBe(seed.modelAnswer);
    expect(card.sources.map((s) => s.slide)).toEqual(seed.exhibits.map((e) => e.source.slide));
  });

  it("does not send checkpoint answers to the AI", async () => {
    const ai = createFakeProvider([JSON.stringify({ skills: [] })]);
    await buildScorecard(seed, finished(), ai);
    const sent = JSON.stringify(ai.calls);
    for (const cp of seed.checkpoints) expect(sent).not.toContain(cp.workedAnswer);
  });

  it("retries once and then throws AiUnavailableError", async () => {
    const ai = createFakeProvider(["nope", "still nope"]);
    await expect(buildScorecard(seed, finished(), ai)).rejects.toBeInstanceOf(AiUnavailableError);
    expect(ai.calls).toHaveLength(2);
  });

  it("works when the candidate barely wrote anything", async () => {
    const s = createSession(seed);
    s.stage = "done";
    const ai = createFakeProvider([JSON.stringify({ skills: [skill("structure", 2, ["anything at all here"])] })]);
    const card = await buildScorecard(seed, s, ai);
    expect(card.skills.every((k) => k.quotes.length === 0)).toBe(true);
  });
});
