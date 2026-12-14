import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it.each([
    ["/history", "/history"],
    ["/case/asian-paints-q2-fy27?session=abc", "/case/asian-paints-q2-fy27?session=abc"],
  ])("keeps in-app path %s", (input, expected) => {
    expect(safeNext(input)).toBe(expected);
  });

  it.each([
    undefined,
    null,
    "",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "\\\\evil.com",
    "/%5Cevil.com\\x",
    "javascript:alert(1)",
  ])("falls back to /history for %s", (input) => {
    expect(safeNext(input)).toBe("/history");
  });
});
