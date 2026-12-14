import "server-only";
import { createGeminiProvider, DEFAULT_GEMINI_FALLBACK_MODEL, DEFAULT_GEMINI_MODEL } from "./gemini";
import { withFallback } from "./fallback";
import type { AiProvider } from "./types";

export type { AiProvider, AiMessage, AiJsonRequest } from "./types";

// Returns null when no key is configured, so callers can show a clear message.
// Uses GEMINI_MODEL first, then GEMINI_FALLBACK_MODEL if the first fails.
export function getAiProvider(): AiProvider | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const primary = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const fallback = process.env.GEMINI_FALLBACK_MODEL || DEFAULT_GEMINI_FALLBACK_MODEL;
  const models = primary === fallback ? [primary] : [primary, fallback];
  return withFallback(models.map((m) => createGeminiProvider(key, m)));
}
