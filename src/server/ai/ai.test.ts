import { afterEach, describe, expect, it, vi } from "vitest";
import { createFakeProvider } from "./fake";
import { getAiProvider } from "./index";

describe("fake provider", () => {
  it("returns replies in order and records calls", async () => {
    const ai = createFakeProvider(["a", "b"]);
    const input = { system: "s", messages: [{ role: "user" as const, text: "hi" }], jsonSchema: {} };
    expect(await ai.generateJson(input)).toBe("a");
    expect(await ai.generateJson(input)).toBe("b");
    expect(ai.calls).toHaveLength(2);
  });

  it("throws when it runs out of replies", async () => {
    const ai = createFakeProvider([]);
    await expect(ai.generateJson({ system: "", messages: [], jsonSchema: {} })).rejects.toThrow();
  });
});

describe("getAiProvider", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is null without GEMINI_API_KEY", () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(getAiProvider()).toBeNull();
  });

  it("returns a provider when the key is set", () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    expect(getAiProvider()).not.toBeNull();
  });
});
