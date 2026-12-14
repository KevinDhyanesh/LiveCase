import "server-only";
import { GoogleGenAI } from "@google/genai";
import type { AiProvider } from "./types";

export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";

export function createGeminiProvider(apiKey: string, model: string): AiProvider {
  const ai = new GoogleGenAI({ apiKey });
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
          temperature: 0.4,
        },
      });
      return response.text ?? "";
    },
  };
}
