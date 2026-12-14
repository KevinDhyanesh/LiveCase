import { afterEach, describe, expect, it, vi } from "vitest";
import { createFakeProvider } from "./fake";
import { getAiProvider } from "./index";
import { withFallback } from "./fallback";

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

describe("withFallback", () => {
  const input = { system: "", messages: [], jsonSchema: {} };
  it("uses the first provider when it works", async () => {
    const a = createFakeProvider(["a"]);
    const b = createFakeProvider(["b"]);
    expect(await withFallback([a, b]).generateJson(input)).toBe("a");
    expect(b.calls).toHaveLength(0);
  });
  it("moves to the next provider when one throws", async () => {
    const broken = { generateJson: async () => { throw new Error("429 quota"); } };
    expect(await withFallback([broken, createFakeProvider(["b"])]).generateJson(input)).toBe("b");
  });
  it("throws the last error when all fail", async () => {
    const e1 = { generateJson: async () => { throw new Error("first"); } };
    const e2 = { generateJson: async () => { throw new Error("second"); } };
    await expect(withFallback([e1, e2]).generateJson(input)).rejects.toThrow("second");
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
