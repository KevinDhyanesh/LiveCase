import "server-only";
import { createGeminiProvider, DEFAULT_GEMINI_MODEL } from "./gemini";
import type { AiProvider } from "./types";

export type { AiProvider, AiMessage, AiJsonRequest } from "./types";

// Returns null when no key is configured, so callers can show a clear message.
export function getAiProvider(): AiProvider | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  return createGeminiProvider(key, process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL);
}
