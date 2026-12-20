import { cn } from "@/lib/utils";
import type { Stage } from "./types";

const STEPS: { id: Stage; label: string }[] = [
  { id: "clarify", label: "Clarify" },
  { id: "structure", label: "Structure" },
  { id: "analyse", label: "Analyse" },
  { id: "synthesise", label: "Synthesise" },
];
const ORDER: Stage[] = ["clarify", "structure", "analyse", "synthesise", "done"];

/** Four connected steps; the current one is marked with the flare, finished ones carry an ink track. */
export function StageBar({ stage }: { stage: Stage }) {
  const current = ORDER.indexOf(stage);
  return (
    <ol className="flex items-center" aria-label="Case stages">
      {STEPS.map((step, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={step.id} aria-current={state === "current" ? "step" : undefined} className="flex items-center">
            {i > 0 && (
              <span aria-hidden className="relative mx-1 h-0.5 w-3 overflow-hidden bg-border sm:w-5">
                <span
                  className={cn("absolute inset-0 origin-left bg-ink transition-transform duration-700 ease-out", i <= current ? "scale-x-100" : "scale-x-0")}
                />
              </span>
            )}
            <span
              className={cn(
                "label inline-flex items-center gap-1.5 border px-2 py-1 transition-all duration-500",
                state === "current" && "flare border-ink text-ink",
                state !== "current" && "border-transparent",
                state === "done" && "text-foreground",
                state === "todo" && "text-muted-foreground"
              )}
            >
              <span className="num" aria-hidden>{state === "done" ? "✓" : i + 1}</span>
              <span className={cn(state !== "current" && "sr-only sm:not-sr-only")}>{step.label}{state === "done" ? <span className="sr-only"> (done)</span> : null}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
