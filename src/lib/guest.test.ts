import { describe, expect, it } from "vitest";
import { needsGuest } from "./guest";

describe("needsGuest", () => {
  it("gives a guest account where a case is played or saved", () => {
    for (const p of ["/case/asian-paints-q2-fy27", "/history", "/progress", "/api/sessions", "/api/sessions/abc/messages"])
      expect(needsGuest(p)).toBe(true);
  });

  it("never on public pages, sign-in or admin", () => {
    for (const p of ["/", "/cases", "/accuracy", "/login", "/admin/factory", "/api/admin/drafts", "/historyx", "/case"])
      expect(needsGuest(p)).toBe(false);
  });
});
