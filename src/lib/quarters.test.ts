import { describe, expect, it } from "vitest";
import { latestReleased, nextQuarter, parseCaseQuarter, quarterLabel, refreshStatus } from "./quarters";

const d = (s: string) => new Date(`${s}T12:00:00+05:30`);

describe("parseCaseQuarter", () => {
  it("reads fiscal and calendar quarters from a case id", () => {
    expect(parseCaseQuarter("asian-paints-q2-fy27")).toEqual({ basis: "fy", year: 27, q: 2 });
    expect(parseCaseQuarter("varun-beverages-q3-cy26")).toEqual({ basis: "cy", year: 26, q: 3 });
  });
  it("returns null for ids without a quarter", () => {
    expect(parseCaseQuarter("market-sizing-evs-pune")).toBeNull();
  });
});

describe("quarterLabel and nextQuarter", () => {
  it("labels quarters", () => {
    expect(quarterLabel({ basis: "fy", year: 27, q: 3 })).toBe("Q3 FY27");
    expect(quarterLabel({ basis: "cy", year: 26, q: 4 })).toBe("Q4 CY26");
  });
  it("rolls over the year after Q4", () => {
    expect(nextQuarter({ basis: "fy", year: 27, q: 4 })).toEqual({ basis: "fy", year: 28, q: 1 });
    expect(nextQuarter({ basis: "fy", year: 27, q: 2 })).toEqual({ basis: "fy", year: 27, q: 3 });
  });
});

describe("latestReleased (SEBI deadlines: 45 days, 60 for the year-end quarter)", () => {
  it("Q2 FY27 (Jul–Sep 2026) is released from 14 Nov 2026", () => {
    expect(latestReleased("fy", d("2026-11-13"))).toEqual({ basis: "fy", year: 27, q: 1 });
    expect(latestReleased("fy", d("2026-11-14"))).toEqual({ basis: "fy", year: 27, q: 2 });
  });
  it("the year-end quarter gets 60 days: Q4 FY27 (Jan–Mar 2027) from 30 May 2027", () => {
    expect(latestReleased("fy", d("2027-05-29"))).toEqual({ basis: "fy", year: 27, q: 3 });
    expect(latestReleased("fy", d("2027-05-30"))).toEqual({ basis: "fy", year: 27, q: 4 });
  });
  it("calendar-year companies: Q3 CY26 (Jul–Sep 2026) from 14 Nov 2026, Q4 CY26 after 60 days", () => {
    expect(latestReleased("cy", d("2026-12-22"))).toEqual({ basis: "cy", year: 26, q: 3 });
    expect(latestReleased("cy", d("2027-03-01"))).toEqual({ basis: "cy", year: 26, q: 4 });
  });
});

describe("refreshStatus", () => {
  it("is up to date when the case covers the newest released quarter", () => {
    expect(refreshStatus({ basis: "fy", year: 27, q: 2 }, d("2026-12-22"))).toEqual({ due: false, latest: "Q2 FY27" });
  });
  it("is due once the next quarter's results deadline has passed", () => {
    expect(refreshStatus({ basis: "fy", year: 27, q: 2 }, d("2027-02-15"))).toEqual({
      due: true,
      latest: "Q2 FY27",
      next: "Q3 FY27",
      dueSince: "2027-02-14",
    });
  });
});
