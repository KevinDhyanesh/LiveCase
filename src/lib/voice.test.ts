import { describe, expect, it } from "vitest";
import { mergeTranscript, pickVoice, shouldAutoSend, toSpeakable } from "./voice";

describe("mergeTranscript", () => {
  it("appends heard words after what was typed, with one space", () => {
    expect(mergeTranscript("Costs first.", "Can I see fuel", "")).toBe("Costs first. Can I see fuel");
  });
  it("shows interim words after final words", () => {
    expect(mergeTranscript("", "Revenue is up", "twenty five")).toBe("Revenue is up twenty five");
  });
  it("returns the typed text untouched when nothing was heard", () => {
    expect(mergeTranscript("hello ", "", "")).toBe("hello ");
  });
  it("collapses extra whitespace from the recogniser", () => {
    expect(mergeTranscript("", "  margin   fell ", " ")).toBe("margin fell");
  });
});

describe("toSpeakable", () => {
  it("reads rupees and percent as words", () => {
    expect(toSpeakable("Revenue was ₹8,513 crore, up 6.4%.")).toBe("Revenue was rupees 8,513 crore, up 6.4 percent.");
  });
  it("strips markdown symbols", () => {
    expect(toSpeakable("**Good.** Now _structure_ it:\n- costs\n- revenue")).toBe("Good. Now structure it: costs. revenue");
  });
  it("drops bracketed source references", () => {
    expect(toSpeakable("Fuel rose 67% (slide 9, PDF page 10).")).toBe("Fuel rose 67 percent.");
  });
});

describe("pickVoice", () => {
  const v = (lang: string, name = lang) => ({ lang, name }) as SpeechSynthesisVoice;
  it("prefers Indian English", () => {
    expect(pickVoice([v("en-US"), v("en-IN"), v("en-GB")])?.lang).toBe("en-IN");
  });
  it("falls back to British, then any English", () => {
    expect(pickVoice([v("fr-FR"), v("en-GB"), v("en-US")])?.lang).toBe("en-GB");
    expect(pickVoice([v("fr-FR"), v("en-AU")])?.lang).toBe("en-AU");
  });
  it("accepts underscore language tags", () => {
    expect(pickVoice([v("en_IN")])?.lang).toBe("en_IN");
  });
  it("returns undefined with no English voice", () => {
    expect(pickVoice([v("fr-FR")])).toBeUndefined();
  });
});

describe("shouldAutoSend", () => {
  it("only sends in hands-free mode", () => {
    expect(shouldAutoSend("costs went up", false)).toBe(false);
    expect(shouldAutoSend("costs went up", true)).toBe(true);
  });
  it("never sends empty or one-character text", () => {
    expect(shouldAutoSend("  ", true)).toBe(false);
    expect(shouldAutoSend("a", true)).toBe(false);
  });
});
