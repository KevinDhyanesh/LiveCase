// Pure helpers for voice mode. The browser speech APIs live in use-voice.ts; these are the testable parts.

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** What the message box shows while listening: typed text, then final words, then interim words. */
export function mergeTranscript(base: string, finalText: string, interim: string): string {
  const heard = squash(`${finalText} ${interim}`);
  if (!heard) return base;
  const typed = base.trimEnd();
  return typed ? `${typed} ${heard}` : heard;
}

/** Turns an interviewer reply into text that reads naturally aloud. */
export function toSpeakable(text: string): string {
  return squash(
    text
      .replace(/\s*\((?:[^()]*\b(?:slide|page|source)\b[^()]*)\)/gi, "") // source references
      .replace(/[*_`#>]+/g, "") // markdown emphasis, code, headings, quotes
      .replace(/\n\s*[-•]\s+/g, ". ") // bullet lists become sentences
      .replace(/^\s*[-•]\s+/, "")
      .replace(/\n+/g, " ")
      .replace(/₹\s?/g, "rupees ")
      .replace(/(\d)\s?%/g, "$1 percent")
  ).replace(/:\./g, ":");
}

const lang = (v: Pick<SpeechSynthesisVoice, "lang">) => v.lang.replace("_", "-").toLowerCase();

/** Indian English first, then British, then any English voice. */
export function pickVoice<V extends Pick<SpeechSynthesisVoice, "lang">>(voices: readonly V[]): V | undefined {
  return (
    voices.find((v) => lang(v) === "en-in") ??
    voices.find((v) => lang(v) === "en-gb") ??
    voices.find((v) => lang(v).startsWith("en"))
  );
}

/** Hands-free mode sends what was heard, but never an empty or one-character result. */
export function shouldAutoSend(text: string, handsFree: boolean): boolean {
  return handsFree && text.trim().length > 1;
}
