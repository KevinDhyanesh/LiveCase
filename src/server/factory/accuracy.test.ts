import { describe, expect, it } from "vitest";
import { measureDraft, summarise } from "./accuracy";

const source = "[page 3]\nRevenue 1,000 crore, up 12.5%. EBITDA 200 crore.\n\n[page 4]\nStores 99";

function seed(rows: (string | number)[][], pdfPage = 3, note?: string) {
  return JSON.stringify({
    id: "x-q2-fy27",
    title: "t",
    company: "c",
    caseType: "Profitability",
    prompt: "p",
    timerMinutes: 25,
    exhibits: [
      { id: "e1", title: "t", unlockTopics: ["a"], columns: ["Item", "Value"], rows, unit: "cr", note, source: { doc: "d", url: "https://x.com", slide: 2, pdfPage } },
    ],
    checkpoints: [{ id: "c1", question: "q", unit: "%", exhibitIds: ["e1"], answer: 20, tolerance: 0.5, workedAnswer: "w" }],
    rootCause: "r",
    rootCauseLeakPhrases: ["l"],
    idealStructure: ["s"],
    rubric: ["1", "2", "3", "4", "5"],
    modelAnswer: "m",
  });
}

describe("measureDraft", () => {
  it("counts exhibit numbers found in the source and exhibits on a real page", () => {
    const m = measureDraft(seed([["Revenue", "1,000"], ["EBITDA", "200"], ["Growth", "12.5%"]]), source);
    expect(m).toEqual({ valid: true, numbers: { total: 3, matched: 3 }, pages: { total: 1, matched: 1 }, publishable: true });
  });
  it("catches invented numbers, including ones in notes", () => {
    const m = measureDraft(seed([["Revenue", "1,000"], ["EBITDA", "210"]], 3, "Margin 21%"), source);
    expect(m.numbers).toEqual({ total: 3, matched: 1 });
    expect(m.publishable).toBe(false);
  });
  it("catches a wrong page", () => {
    expect(measureDraft(seed([["Stores", "99"]], 7), source).pages).toEqual({ total: 1, matched: 0 });
  });
  it("marks unparseable output as invalid with nothing counted", () => {
    expect(measureDraft("{not json", source)).toEqual({ valid: false, numbers: { total: 0, matched: 0 }, pages: { total: 0, matched: 0 }, publishable: false });
  });
});

describe("summarise", () => {
  it("pools numbers and pages across drafts and reports rates", () => {
    const s = summarise([
      { valid: true, numbers: { total: 10, matched: 9 }, pages: { total: 3, matched: 3 }, publishable: false },
      { valid: true, numbers: { total: 10, matched: 10 }, pages: { total: 4, matched: 3 }, publishable: true },
      { valid: false, numbers: { total: 0, matched: 0 }, pages: { total: 0, matched: 0 }, publishable: false },
    ]);
    expect(s).toEqual({
      drafts: 3,
      validRate: 2 / 3,
      numberAccuracy: 19 / 20,
      inventedNumbers: 1,
      pageAccuracy: 6 / 7,
      publishableRate: 1 / 3,
    });
  });
  it("returns null rates with no data", () => {
    expect(summarise([])).toEqual({ drafts: 0, validRate: null, numberAccuracy: null, inventedNumbers: 0, pageAccuracy: null, publishableRate: null });
  });
});
