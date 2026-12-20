import { describe, expect, it } from "vitest";
import { filterCases, newThisWeek, caseTypes, type PickerCase } from "./picker";

const c = (id: string, caseType: string, difficulty: PickerCase["difficulty"], publishedOn: string): PickerCase => ({
  id,
  title: id,
  company: id,
  caseType,
  difficulty,
  publishedOn,
});

const cases = [
  c("a", "Profitability", "Easy", "2026-12-14"),
  c("b", "Growth", "Medium", "2026-12-20"),
  c("c", "Profitability", "Hard", "2026-12-19"),
  c("d", "Market strategy", "Medium", "2026-12-01"),
];

describe("newThisWeek", () => {
  it("returns cases published in the last 7 days, newest first", () => {
    expect(newThisWeek(cases, new Date("2026-12-20T12:00:00Z")).map((x) => x.id)).toEqual(["b", "c", "a"]);
  });
  it("excludes cases older than 7 days", () => {
    expect(newThisWeek(cases, new Date("2026-12-22T12:00:00Z")).map((x) => x.id)).toEqual(["b", "c"]);
  });
  it("is empty when nothing is new", () => {
    expect(newThisWeek(cases, new Date("2027-02-01T00:00:00Z"))).toEqual([]);
  });
});

describe("filterCases", () => {
  it("returns everything with no filters", () => {
    expect(filterCases(cases, {})).toHaveLength(4);
  });
  it("filters by type and difficulty together", () => {
    expect(filterCases(cases, { caseType: "Profitability" }).map((x) => x.id)).toEqual(["a", "c"]);
    expect(filterCases(cases, { difficulty: "Medium" }).map((x) => x.id)).toEqual(["b", "d"]);
    expect(filterCases(cases, { caseType: "Profitability", difficulty: "Hard" }).map((x) => x.id)).toEqual(["c"]);
  });
});

describe("caseTypes", () => {
  it("lists distinct case types in alphabetical order", () => {
    expect(caseTypes(cases)).toEqual(["Growth", "Market strategy", "Profitability"]);
  });
});
