import type { AiJsonRequest, AiProvider } from "./types";

// A scripted stand-in for tests: no key, no network, fully predictable.
export function createFakeProvider(
  replies: string[]
): AiProvider & { calls: AiJsonRequest[] } {
  const queue = [...replies];
  const calls: AiJsonRequest[] = [];
  return {
    calls,
    async generateJson(input) {
      calls.push(input);
      const next = queue.shift();
      if (next === undefined) throw new Error("Fake AI has no more replies");
      return next;
    },
  };
}
