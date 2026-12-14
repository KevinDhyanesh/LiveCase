import { describe, expect, it } from "vitest";
import { getCase } from "./index";
import { toPublicCase, toPublicExhibit } from "./public";
import { expectNoPrivate } from "@/test/private";

const seed = getCase("asian-paints-q2-fy27")!;
const PRIVATE_KEYS = [
  "rootCause",
  "rootCauseLeakPhrases",
  "idealStructure",
  "rubric",
  "modelAnswer",
  "answer",
  "tolerance",
  "workedAnswer",
  "unlockTopics",
  "rows",
];

function allKeys(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => allKeys(v, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) {
      out.push(k);
      allKeys(v, out);
    }
  return out;
}

describe("toPublicCase", () => {
  it("has no private keys at any depth", () => {
    const keys = allKeys(toPublicCase(seed));
    for (const k of PRIVATE_KEYS) expect(keys).not.toContain(k);
  });

  it("contains none of the answer-key text", () => {
    expectNoPrivate(JSON.stringify(toPublicCase(seed)), seed);
  });

  it("does not reveal checkpoint answers as numbers", () => {
    const json = JSON.stringify(toPublicCase(seed));
    expect(json).not.toContain("17.1");
    expect(json).not.toContain("286");
  });

  it("keeps what the candidate needs", () => {
    const pub = toPublicCase(seed);
    expect(pub.prompt).toBe(seed.prompt);
    expect(pub.exhibits.map((e) => e.id)).toEqual(seed.exhibits.map((e) => e.id));
    expect(pub.checkpoints.map((c) => c.question)).toEqual(
      seed.checkpoints.map((c) => c.question)
    );
  });
});

describe("toPublicExhibit", () => {
  it("includes rows and source but not unlock topics", () => {
    const ex = toPublicExhibit(seed.exhibits[0]);
    expect(ex.rows.length).toBeGreaterThan(0);
    expect(ex.source.slide).toBe(25);
    expect(allKeys(ex)).not.toContain("unlockTopics");
  });
});
