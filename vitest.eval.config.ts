import { defineConfig, mergeConfig } from "vitest/config";
import { loadEnv } from "vite";
import base from "./vitest.config";

// The AI accuracy benchmark: real Gemini calls, so it never runs with the normal tests.
// Run it with: npm run eval:factory
export default mergeConfig(
  base,
  defineConfig({
    test: {
      include: ["src/eval/**/*.eval.ts"],
      env: loadEnv("", process.cwd(), ""),
      testTimeout: 60 * 60 * 1000,
    },
  })
);
