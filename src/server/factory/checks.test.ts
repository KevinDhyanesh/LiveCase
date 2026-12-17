import { describe, expect, it } from "vitest";
import { checkNumbers, checkPages, pageMarkers, validateDraft } from "./checks";
import { getCase } from "@/server/cases";

const seed = getCase("asian-paints-q2-fy27")!;

// Source text that contains every number the Asian Paints seed uses, with page markers.
const SOURCE = `
[page 15] Decorative volume growth: Q1 FY25 7.1% Q2 FY25 -0.5% Q3 FY25 1.6% Q4 FY25 1.8% Q1 FY26 3.9%
Q2 FY26 10.9% Q3 FY26 7.9% Q4 FY26 12.4% Q1 FY27 9.0% Q2 FY27 6.4%. Decorative revenue grew 14.5%.
[page 25] Standalone gross margin: 41.0% 43.0% 44.9% 43.2% 43.7% 44.9% 45.6% 43.8% 40.3%
[page 26] Net sales 7,336 8,424 (14.8%). Gross contribution 3,227 3,426 (6%). PBDIT 1,360 1,440 (5.9%). PAT 956 1,096 (14.6%).
`;

describe("pageMarkers", () => {
  it("finds [page N] markers", () => {
    expect([...pageMarkers(SOURCE)].sort((a, b) => a - b)).toEqual([15, 25, 26]);
    expect(pageMarkers("no markers").size).toBe(0);
  });
});

describe("checkNumbers", () => {
  it("passes when every exhibit number is in the source", () => {
    expect(checkNumbers(seed, SOURCE)).toEqual([]);
  });

  it("lists exhibit numbers that are not in the source", () => {
    const tampered = structuredClone(seed);
    tampered.exhibits[0].rows[0][2] = 8500;
    tampered.exhibits[1].rows[0][1] = "41.5%";
    const problems = checkNumbers(tampered, SOURCE);
    expect(problems.map((p) => p.value)).toEqual(["8500", "41.5"]);
    expect(problems[0].exhibitId).toBe("standalone-summary");
  });

  it("ignores labels like Q2 FY27 and slide/page references", () => {
    const s = structuredClone(seed);
    s.exhibits[2].note = "Q2 FY27 value grew 14.5% (slide 17, page 18).";
    expect(checkNumbers(s, SOURCE)).toEqual([]);
  });

  it("matches numbers written with or without commas", () => {
    const s = structuredClone(seed);
    s.exhibits[0].rows[0][1] = "7336";
    expect(checkNumbers(s, SOURCE)).toEqual([]);
  });

  it("does not count page markers or slide/page references in the source as data", () => {
    const s = structuredClone(seed);
    s.exhibits[0].rows[0][1] = 26; // only appears in the source as "[page 26]"
    s.exhibits[0].rows[1][1] = 17; // only appears as "slide 17"
    const problems = checkNumbers(s, SOURCE + "\nSee slide 17.");
    expect(problems.map((p) => p.value)).toEqual(["26", "17"]);
  });

  it("catches a flipped sign", () => {
    const s = structuredClone(seed);
    s.exhibits[2].rows[2][1] = "-1.6%"; // source has +1.6%
    s.exhibits[2].rows[1][1] = "0.5%"; // source has only -0.5%
    expect(checkNumbers(s, SOURCE).map((p) => p.value)).toEqual(["0.5", "-1.6"]);
  });

  it("treats a bracketed source number as negative or plain, but a minus as negative only", () => {
    const s = structuredClone(seed);
    s.exhibits[0].rows[1][2] = "-6%"; // source has "(6%)"
    expect(checkNumbers(s, SOURCE)).toEqual([]);
  });

  it("checks numbers glued to Rs./letters, but not period labels like Q2, FY27 or H1FY26", () => {
    const s = structuredClone(seed);
    s.exhibits[0].rows[0][0] = "Net sales Rs.999 (H1FY26)";
    s.exhibits[0].rows[1][0] = "x500";
    expect(checkNumbers(s, SOURCE).map((p) => p.value)).toEqual(["999", "500"]);
  });
});

describe("checkPages", () => {
  it("passes when every exhibit page has a marker", () => {
    expect(checkPages(seed, SOURCE)).toEqual([]);
  });

  it("flags an exhibit whose page has no marker", () => {
    const s = structuredClone(seed);
    s.exhibits[0].source.pdfPage = 40;
    expect(checkPages(s, SOURCE)).toEqual([{ exhibitId: "standalone-summary", pdfPage: 40 }]);
  });
});

describe("validateDraft", () => {
  it("accepts a valid seed with all numbers sourced", () => {
    const r = validateDraft(JSON.stringify(seed), SOURCE);
    expect(r.errors).toEqual([]);
    expect(r.unmatched).toEqual([]);
    expect(r.badPages).toEqual([]);
    expect(r.publishable).toBe(true);
    expect(r.seed?.id).toBe(seed.id);
  });

  it("reports bad JSON", () => {
    const r = validateDraft("{not json", SOURCE);
    expect(r.publishable).toBe(false);
    expect(r.errors[0]).toMatch(/JSON/);
  });

  it("reports schema problems with their path", () => {
    const bad = structuredClone(seed) as Record<string, unknown>;
    delete bad.rootCause;
    const r = validateDraft(JSON.stringify(bad), SOURCE);
    expect(r.publishable).toBe(false);
    expect(r.errors.join(" ")).toMatch(/rootCause/);
  });

  it("requires a URL-safe id", () => {
    const r = validateDraft(JSON.stringify({ ...seed, id: "Asian Paints!" }), SOURCE);
    expect(r.errors.join(" ")).toMatch(/id/);
  });

  it("is not publishable with unsourced numbers or missing page markers", () => {
    expect(validateDraft(JSON.stringify(seed), "[page 26] nothing else").publishable).toBe(false);
    expect(validateDraft(JSON.stringify(seed), SOURCE.replace(/\[page \d+\]/g, "")).publishable).toBe(false);
  });
});
