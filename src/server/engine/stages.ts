export const STAGES = ["clarify", "structure", "analyse", "synthesise", "done"] as const;
export type Stage = (typeof STAGES)[number];

export type CheckpointState = { id: string; attempts: number; passed: boolean };

export function nextStage(stage: Stage): Stage {
  const i = STAGES.indexOf(stage);
  return STAGES[Math.min(i + 1, STAGES.length - 1)];
}

// The server, not the AI, decides whether the case may move on.
// Leaving "analyse" needs every maths checkpoint either passed or tried twice.
export function canAdvance(stage: Stage, checkpoints: CheckpointState[]): boolean {
  if (stage === "done") return false;
  if (stage === "analyse") return checkpoints.every((c) => c.passed || c.attempts >= 2);
  return true;
}
