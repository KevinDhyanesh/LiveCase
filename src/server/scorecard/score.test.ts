import { describe, expect, it } from "vitest";
import { SKILLS, mathsScore, verifyQuotes } from "./score";

describe("SKILLS", () => {
  it("lists the 5 skills from the brief in order", () => {
    expect(SKILLS.map((s) => s.id)).toEqual(["structure", "hypothesis", "maths", "chartReading", "synthesis"]);
  });
});

describe("mathsScore", () => {
  it("gives 5 for right first try, 3 for right second try, 1 for missed", () => {
    expect(mathsScore([{ id: "a", attempts: 1, passed: true }])).toBe(5);
    expect(mathsScore([{ id: "a", attempts: 2, passed: true }])).toBe(3);
    expect(mathsScore([{ id: "a", attempts: 2, passed: false }])).toBe(1);
    expect(mathsScore([{ id: "a", attempts: 0, passed: false }])).toBe(1);
  });

  it("averages and rounds across checkpoints", () => {
    expect(
      mathsScore([
        { id: "a", attempts: 1, passed: true },
        { id: "b", attempts: 2, passed: true },
      ])
    ).toBe(4);
    expect(
      mathsScore([
        { id: "a", attempts: 1, passed: true },
        { id: "b", attempts: 2, passed: false },
      ])
    ).toBe(3);
  });
});

describe("verifyQuotes", () => {
  const candidate = [
    "Profit = revenue - costs. I'd split costs into raw material and operating costs.",
    "I think   input costs rose faster than prices.",
  ];

  it("keeps a verbatim quote", () => {
    expect(verifyQuotes(["split costs into raw material"], candidate)).toEqual(["split costs into raw material"]);
  });

  it("ignores case, extra spaces and curly quotes", () => {
    expect(verifyQuotes(["I think input costs rose"], candidate)).toHaveLength(1);
    expect(verifyQuotes(["“I’d split costs into raw material”"], candidate)).toHaveLength(1);
  });

  it("drops invented quotes and fragments under 3 words", () => {
    expect(verifyQuotes(["margins fell because of competition"], candidate)).toEqual([]);
    expect(verifyQuotes(["raw material"], candidate)).toEqual([]);
  });

  it("keeps at most 2 quotes", () => {
    expect(
      verifyQuotes(["split costs into raw", "input costs rose faster", "revenue - costs. I'd split"], candidate)
    ).toHaveLength(2);
  });
});
