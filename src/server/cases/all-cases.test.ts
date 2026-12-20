import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { listCases } from "./index";
import { validateDraft } from "@/server/factory/checks";

// Every hand-built case must pass the same checks as a factory case: each exhibit number appears in
// the transcribed official source, each exhibit page has a [page N] marker, and checkpoints are consistent.
const sourceFor = (id: string) => join(__dirname, "sources", `${id}.txt`);

describe.each(listCases().map((c) => [c.id, c] as const))("case %s", (id, seed) => {
  it("has its source text saved", () => {
    expect(existsSync(sourceFor(id))).toBe(true);
  });

  it("passes the factory checks against its source", () => {
    const check = validateDraft(JSON.stringify(seed), readFileSync(sourceFor(id), "utf8"));
    expect({ errors: check.errors, unmatched: check.unmatched, badPages: check.badPages }).toEqual({
      errors: [],
      unmatched: [],
      badPages: [],
    });
  });

  it("has 3-4 exhibits, 2 checkpoints and a 5-line rubric", () => {
    expect(seed.exhibits.length).toBeGreaterThanOrEqual(3);
    expect(seed.exhibits.length).toBeLessThanOrEqual(4);
    expect(seed.checkpoints).toHaveLength(2);
    expect(seed.rubric).toHaveLength(5);
  });

  it("never states a checkpoint answer in the opening prompt", () => {
    for (const cp of seed.checkpoints) expect(seed.prompt).not.toContain(String(cp.answer));
  });
});

it("has 10 cases with unique ids", () => {
  const ids = listCases().map((c) => c.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.length).toBe(10);
});
