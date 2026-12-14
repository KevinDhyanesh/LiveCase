import { describe, expect, it } from "vitest";
import { CaseSeedSchema } from "./schema";
import { getCase } from "./index";

const seed = getCase("asian-paints-q2-fy27")!;

describe("Asian Paints Q2 FY27 seed", () => {
  it("exists and parses with CaseSeedSchema", () => {
    expect(seed).toBeDefined();
    expect(() => CaseSeedSchema.parse(seed)).not.toThrow();
  });

  it("every exhibit has a source with pdfPage = slide + 1", () => {
    for (const ex of seed.exhibits) {
      expect(ex.source.doc.length).toBeGreaterThan(0);
      expect(ex.source.pdfPage).toBe(ex.source.slide + 1);
    }
  });

  it("exhibit rows match their column count", () => {
    for (const ex of seed.exhibits) {
      for (const row of ex.rows) expect(row.length).toBe(ex.columns.length);
    }
  });

  it("checkpoint answers agree with the exhibit numbers", () => {
    const pbdit = seed.checkpoints.find((c) => c.id === "pbdit-margin")!;
    expect(Math.abs((1440 / 8424) * 100 - pbdit.answer)).toBeLessThan(0.05);
    const gp = seed.checkpoints.find((c) => c.id === "gross-profit-lost")!;
    expect(Math.abs((8424 * (43.7 - 40.3)) / 100 - gp.answer)).toBeLessThan(1);
  });

  it("checkpoints only point at exhibits that exist", () => {
    const ids = seed.exhibits.map((e) => e.id);
    for (const cp of seed.checkpoints) for (const id of cp.exhibitIds) expect(ids).toContain(id);
  });

  it("returns undefined for an unknown case", () => {
    expect(getCase("nope")).toBeUndefined();
  });
});
