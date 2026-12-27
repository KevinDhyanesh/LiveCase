// The small decisions behind the case room animations. The motion itself is CSS (globals.css).

/** The exhibit tab the user picked, and how many exhibits were unlocked when they picked it. */
export type ExhibitPick = { id: string; outOf: number } | null;

/** The picked exhibit, until a new one unlocks: then the newest comes to the front. */
export function activeExhibit<T extends { id: string }>(exhibits: T[], pick: ExhibitPick): T | undefined {
  const picked = pick?.outOf === exhibits.length ? exhibits.find((e) => e.id === pick.id) : undefined;
  return picked ?? exhibits.at(-1);
}

export const LANDING_GAP_MS = 220;

/** When the next scorecard number should land: now, or one gap after the previous one if that is later. */
export function nextLanding(now: number, previous: number | null): number {
  return previous === null ? now : Math.max(now, previous + LANDING_GAP_MS);
}
