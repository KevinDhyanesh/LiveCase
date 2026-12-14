/**
 * The AI provider failed or kept returning unusable output.
 * reason: "quota" = free-tier limit used up (HTTP 429); "busy" = overloaded, timed out, or bad output.
 */
export class AiUnavailableError extends Error {
  constructor(public readonly reason: "quota" | "busy") {
    super(`AI provider unavailable (${reason})`);
    this.name = "AiUnavailableError";
  }
}

export const isQuotaError = (err: unknown) => /\b429\b|quota|RESOURCE_EXHAUSTED/i.test(String(err));
