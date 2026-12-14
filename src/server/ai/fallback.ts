import type { AiProvider } from "./types";

// Tries each provider in order until one answers. Used to fall back to a lighter
// Gemini model when the main one is overloaded (503) or out of free quota (429).
export function withFallback(providers: AiProvider[]): AiProvider {
  return {
    async generateJson(input) {
      let lastError: unknown = new Error("No AI providers configured");
      for (const p of providers) {
        try {
          return await p.generateJson(input);
        } catch (err) {
          lastError = err;
        }
      }
      throw lastError;
    },
  };
}
