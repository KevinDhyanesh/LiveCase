import { describe, expect, it } from "vitest";
import { LANDING_GAP_MS, activeExhibit, nextLanding } from "./case-room-motion";

const [a, b, c] = [{ id: "a" }, { id: "b" }, { id: "c" }];

describe("activeExhibit", () => {
  it("shows nothing before the first unlock", () => {
    expect(activeExhibit([], null)).toBeUndefined();
  });
  it("shows the newest exhibit by default", () => {
    expect(activeExhibit([a, b], null)).toBe(b);
  });
  it("keeps the exhibit the user picked", () => {
    expect(activeExhibit([a, b], { id: "a", outOf: 2 })).toBe(a);
  });
  it("brings a newly unlocked exhibit to the front, over an older pick", () => {
    expect(activeExhibit([a, b, c], { id: "a", outOf: 2 })).toBe(c);
  });
  it("falls back to the newest when the pick is from another session", () => {
    expect(activeExhibit([a, b], { id: "gone", outOf: 2 })).toBe(b);
  });
});

describe("nextLanding", () => {
  it("lands the first number straight away", () => {
    expect(nextLanding(1000, null)).toBe(1000);
  });
  it("queues numbers that appear together, one gap apart", () => {
    const first = nextLanding(1000, null);
    expect(nextLanding(1000, first)).toBe(1000 + LANDING_GAP_MS);
  });
  it("does not delay a number the user scrolls to later", () => {
    expect(nextLanding(9000, 1000)).toBe(9000);
  });
});
