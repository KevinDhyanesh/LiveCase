import "server-only";
import { getCase } from "./index";
import type { CaseSeed } from "./schema";

/** Where playable cases come from: the hand-built ones in code, plus ones published from the factory. */
export interface CaseCatalog {
  get(id: string): Promise<CaseSeed | undefined>;
}

/** Only the hand-built cases in code (tests and fallback). */
export function createCodeCatalog(extra: CaseSeed[] = []): CaseCatalog {
  return {
    async get(id) {
      return getCase(id) ?? extra.find((c) => c.id === id);
    },
  };
}
