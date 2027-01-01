import { describe, expect, it } from "vitest";
import { stageGoalsFor } from "./prompt";

describe("stageGoalsFor", () => {
  it("keeps the profit-vs-sales goals for profitability cases", () => {
    expect(stageGoalsFor("Profitability").clarify).toMatch(/profit growth lags sales growth/);
    expect(stageGoalsFor("Profitability").structure).toMatch(/revenue from costs/);
    expect(stageGoalsFor("Profitability").structure).toMatch(/as far as tax/);
  });
  it("asks market sizing candidates to define the market and build a segmented estimate", () => {
    const g = stageGoalsFor("Market sizing");
    expect(g.clarify).toMatch(/what exactly is being counted/i);
    expect(g.structure).toMatch(/segment/i);
    expect(g.structure).toMatch(/assumption/i);
    expect(g.synthesise).toMatch(/number first/i);
  });
  it("asks market entry candidates for attractiveness, ability to win, economics and entry mode", () => {
    const g = stageGoalsFor("Market entry");
    expect(g.structure).toMatch(/attractive/i);
    expect(g.structure).toMatch(/economics/i);
    expect(g.structure).toMatch(/how to enter/i);
    expect(g.synthesise).toMatch(/go or no-go/i);
  });
  it("gives growth and strategy cases a growth-driver goal, not the profitability one", () => {
    for (const t of ["Growth", "Growth strategy", "Market strategy"]) {
      expect(stageGoalsFor(t).clarify).not.toMatch(/profit growth lags/);
      expect(stageGoalsFor(t).structure).toMatch(/growth/i);
    }
  });
  it("asks pricing candidates for customer reaction and the break-even loss", () => {
    const g = stageGoalsFor("Pricing");
    expect(g.structure).toMatch(/leave|churn/i);
    expect(g.structure).toMatch(/break-even/i);
    expect(g.synthesise).toMatch(/raise, hold or cut/i);
  });
  it("asks M&A candidates for price paid, synergies, funding and integration", () => {
    const g = stageGoalsFor("M&A");
    expect(g.structure).toMatch(/price/i);
    expect(g.structure).toMatch(/synerg/i);
    expect(g.structure).toMatch(/debt|fund/i);
    expect(g.structure).toMatch(/integrat/i);
    expect(g.synthesise).toMatch(/verdict/i);
  });
  it("keeps the analyse goal (server checks the maths) for every type", () => {
    for (const t of ["Profitability", "Market sizing", "Market entry", "Growth", "Pricing", "M&A"]) {
      expect(stageGoalsFor(t).analyse).toMatch(/server checks the maths/);
    }
  });
});
