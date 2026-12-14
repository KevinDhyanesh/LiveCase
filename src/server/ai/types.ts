// The one interface every AI provider implements. Swap Gemini for another model
// by writing a new adapter; nothing else in the app needs to change.
export type AiMessage = { role: "user" | "model"; text: string };

export type AiJsonRequest = {
  system: string;
  messages: AiMessage[];
  jsonSchema: object;
};

export interface AiProvider {
  /** Returns the model's raw JSON text. The caller validates it. */
  generateJson(input: AiJsonRequest): Promise<string>;
}
