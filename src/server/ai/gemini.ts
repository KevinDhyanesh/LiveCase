import "server-only";
import { GoogleGenAI } from "@google/genai";
import type { AiProvider } from "./types";

export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
// Lighter model used when the main one is overloaded or out of free quota.
export const DEFAULT_GEMINI_FALLBACK_MODEL = "gemini-3.5-flash-lite";

export function createGeminiProvider(apiKey: string, model: string): AiProvider {
  // No hidden SDK retries: they made an overloaded model hang until the timeout.
  // Our own code retries once and then falls back to a lighter model.
  const ai = new GoogleGenAI({ apiKey, httpOptions: { retryOptions: { attempts: 1 } } });
  return {
    async generateJson({ system, messages, jsonSchema }) {
      const response = await ai.models.generateContent({
        model,
        // Gemini expects the conversation to open with a user turn.
        contents: [
          ...(messages[0]?.role === "model"
            ? [{ role: "user", parts: [{ text: "Start the case." }] }]
            : []),
          ...messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
        ],
        config: {
          systemInstruction: system,
          responseMimeType: "application/json",
          responseJsonSchema: jsonSchema,
          // Give up after 25s so a hung call can't freeze the case; the interviewer then retries once.
          abortSignal: AbortSignal.timeout(25_000),
        },
      });
      return response.text ?? "";
    },
  };
}
