import { describe, expect, it } from "vitest";
import { buildProgress, type ScoredCase } from "./progress";
import type { PickerCase } from "./picker";

const catalog: PickerCase[] = [
  { id: "easy-1", title: "E1", company: "A", caseType: "Profitability", difficulty: "Easy", publishedOn: "2026-12-10" },
  { id: "med-1", title: "M1", company: "B", caseType: "Growth", difficulty: "Medium", publishedOn: "2026-12-12" },
  { id: "med-2", title: "M2", company: "C", caseType: "Growth", difficulty: "Medium", publishedOn: "2026-12-18" },
  { id: "hard-1", title: "H1", company: "D", caseType: "Profitability", difficulty: "Hard", publishedOn: "2026-12-19" },
];

const scored = (caseId: string, day: number, overall: number, s: [number, number, number, number, number]): ScoredCase => ({
  sessionId: `${caseId}-${day}`,
  caseId,
  scoredAt: Date.UTC(2026, 11, day),
  overall,
  skills: [
    { id: "structure", score: s[0] },
    { id: "hypothesis", score: s[1] },
    { id: "maths", score: s[2] },
    { id: "chartReading", score: s[3] },
    { id: "synthesis", score: s[4] },
  ],
});

describe("buildProgress", () => {
  it("returns an empty state and an easy first drill when nothing is scored", () => {
    const p = buildProgress([], catalog);
    expect(p.history).toEqual([]);
    expect(p.weakestSkill).toBeNull();
    expect(p.nextDrill?.caseId).toBe("easy-1");
  });

  it("orders history oldest to newest", () => {
    const p = buildProgress([scored("med-1", 15, 3, [3, 3, 3, 3, 3]), scored("easy-1", 11, 2, [2, 2, 2, 2, 2])], catalog);
    expect(p.history.map((h) => h.caseId)).toEqual(["easy-1", "med-1"]);
  });

  it("averages skills over the last 5 scored cases only", () => {
    const older = scored("easy-1", 1, 1, [1, 1, 1, 1, 1]);
    const recent = [2, 3, 4, 5, 6].map((d) => scored("med-1", d, 4, [4, 4, 4, 4, 4]));
    const p = buildProgress([older, ...recent], catalog);
    expect(p.skillAverages.find((s) => s.id === "structure")!.average).toBe(4);
  });

  it("picks the lowest-average skill, breaking ties by the fixed skill order", () => {
    const p = buildProgress([scored("med-1", 2, 3, [4, 2, 2, 5, 3])], catalog);
    expect(p.weakestSkill?.id).toBe("hypothesis");
  });

  it("suggests an unplayed case at the candidate's level", () => {
    // average overall 3.0 -> Medium; med-1 already played -> med-2
    const p = buildProgress([scored("med-1", 2, 3, [3, 3, 3, 3, 3])], catalog);
    expect(p.nextDrill?.caseId).toBe("med-2");
  });

  it("moves strong candidates to hard cases", () => {
    const p = buildProgress([scored("med-1", 2, 4.2, [4, 4, 4, 5, 4])], catalog);
    expect(p.nextDrill?.caseId).toBe("hard-1");
  });

  it("falls back to the nearest difficulty when the level has nothing unplayed", () => {
    const all = ["easy-1"].map((id) => scored(id, 3, 1.5, [1, 2, 2, 1, 2]));
    // level Easy, easy-1 played -> nearest is Medium (newest first: med-2)
    expect(buildProgress(all, catalog).nextDrill?.caseId).toBe("med-2");
  });

  it("repeats the least recently played case once everything is played", () => {
    const all = [
      scored("easy-1", 1, 3, [3, 3, 3, 3, 3]),
      scored("med-1", 2, 3, [3, 3, 3, 3, 3]),
      scored("med-2", 3, 3, [3, 3, 3, 3, 3]),
      scored("hard-1", 4, 3, [3, 3, 3, 3, 3]),
    ];
    expect(buildProgress(all, catalog).nextDrill?.caseId).toBe("easy-1");
  });

  it("gives a practice tip for the weakest skill", () => {
    const p = buildProgress([scored("med-1", 2, 3, [4, 4, 1, 4, 4])], catalog);
    expect(p.weakestSkill?.id).toBe("maths");
    expect(p.weakestSkill?.tip.length).toBeGreaterThan(20);
  });
});
