import { describe, expect, it } from "vitest";
import { STAGES, canAdvance, nextStage } from "./stages";
import { releaseExhibits } from "./exhibits";
import { checkAnswer, parseAnswer, parseNumber } from "./maths";
import { getCase } from "@/server/cases";

const seed = getCase("asian-paints-q2-fy27")!;

describe("parseAnswer (unit-aware)", () => {
  it.each([
    ["17.1%, down from 18.5% last year", "%", 17.1],
    ["It is 17.1 percent", "%", 17.1],
    ["₹286 crore, which is 3.4% of sales", "cr", 286],
    ["Rs.286 crore", "cr", 286],
    ["Rs 286", "cr", 286],
    ["about 286", "cr", 286],
    ["28,600 lakh", "cr", 286],
  ] as const)("%s (%s) -> %s", (text, unit, expected) => {
    expect(parseAnswer(text, unit)).toBeCloseTo(expected, 6);
  });

  it("treats a question as not an answer", () => {
    expect(parseAnswer("Is PBDIT 1,440?", "%")).toBeNull();
    expect(parseAnswer("Can I see Q2 FY27 numbers?", "cr")).toBeNull();
  });
});

describe("stages", () => {
  it("run in order and stop at done", () => {
    expect(STAGES).toEqual(["clarify", "structure", "analyse", "synthesise", "done"]);
    expect(nextStage("clarify")).toBe("structure");
    expect(nextStage("synthesise")).toBe("done");
    expect(nextStage("done")).toBe("done");
  });

  it("gate analyse -> synthesise on checkpoints", () => {
    expect(canAdvance("analyse", [{ id: "a", attempts: 0, passed: false }])).toBe(false);
    expect(canAdvance("analyse", [{ id: "a", attempts: 1, passed: false }])).toBe(false);
    expect(canAdvance("analyse", [{ id: "a", attempts: 1, passed: true }])).toBe(true);
    expect(canAdvance("analyse", [{ id: "a", attempts: 2, passed: false }])).toBe(true);
    expect(
      canAdvance("analyse", [
        { id: "a", attempts: 1, passed: true },
        { id: "b", attempts: 0, passed: false },
      ])
    ).toBe(false);
  });

  it("let other stages advance, but never past done", () => {
    expect(canAdvance("clarify", [])).toBe(true);
    expect(canAdvance("structure", [])).toBe(true);
    expect(canAdvance("synthesise", [])).toBe(true);
    expect(canAdvance("done", [])).toBe(false);
  });
});

describe("releaseExhibits", () => {
  it("never releases during clarify", () => {
    expect(releaseExhibits("clarify", ["standalone-summary"], seed, [])).toEqual([]);
  });

  it("releases known ids once, ignoring unknown and duplicates", () => {
    expect(
      releaseExhibits(
        "structure",
        ["standalone-summary", "made-up", "standalone-summary", "gross-margin-trend"],
        seed,
        ["gross-margin-trend"]
      )
    ).toEqual(["standalone-summary"]);
  });

  it("releases nothing once done", () => {
    expect(releaseExhibits("done", ["standalone-summary"], seed, [])).toEqual([]);
  });
});

describe("parseNumber", () => {
  it.each([
    ["about 17.1 %", 17.1],
    ["17.1%", 17.1],
    ["₹286 crore", 286],
    ["286cr", 286],
    ["Rs 286 cr", 286],
    ["1,440", 1440],
    ["28,600 lakh", 286],
    ["it falls from 18.5 to 17.1", 17.1],
    ["-0.5%", -0.5],
    ["17.1% in Q2 FY27", 17.1],
    ["Q2 FY27 PBDIT margin is 17.1", 17.1],
  ])("%s -> %s", (text, expected) => {
    expect(parseNumber(text)).toBeCloseTo(expected, 6);
  });

  it("returns null when there is no number", () => {
    expect(parseNumber("no idea")).toBeNull();
    expect(parseNumber("")).toBeNull();
  });
});

describe("checkAnswer", () => {
  const pbdit = seed.checkpoints.find((c) => c.id === "pbdit-margin")!;
  const gp = seed.checkpoints.find((c) => c.id === "gross-profit-lost")!;
  it("accepts answers within tolerance", () => {
    expect(checkAnswer(pbdit, 17.1)).toBe(true);
    expect(checkAnswer(pbdit, 17.0)).toBe(true);
    expect(checkAnswer(gp, 280)).toBe(true);
    expect(checkAnswer(gp, 296)).toBe(true);
  });
  it("rejects answers outside tolerance", () => {
    expect(checkAnswer(pbdit, 16.8)).toBe(false);
    expect(checkAnswer(pbdit, 18.5)).toBe(false);
    expect(checkAnswer(gp, 275)).toBe(false);
  });
});
