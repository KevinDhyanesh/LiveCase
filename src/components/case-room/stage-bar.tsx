import { cn } from "@/lib/utils";
import type { Stage } from "./types";

const STEPS: { id: Stage; label: string }[] = [
  { id: "clarify", label: "Clarify" },
  { id: "structure", label: "Structure" },
  { id: "analyse", label: "Analyse" },
  { id: "synthesise", label: "Synthesise" },
];
const ORDER: Stage[] = ["clarify", "structure", "analyse", "synthesise", "done"];

/** Four connected steps; the current one glows ember, finished ones carry a filled track. */
export function StageBar({ stage }: { stage: Stage }) {
  const current = ORDER.indexOf(stage);
  return (
    <ol className="flex items-center" aria-label="Case stages">
      {STEPS.map((step, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={step.id} aria-current={state === "current" ? "step" : undefined} className="flex items-center">
            {i > 0 && (
              <span aria-hidden className="relative mx-1 h-px w-3 overflow-hidden bg-border sm:w-5">
                <span
                  className={cn("absolute inset-0 origin-left bg-ember transition-transform duration-700 ease-out", i <= current ? "scale-x-100" : "scale-x-0")}
                />
              </span>
            )}
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs transition-all duration-500",
                state === "current" && "bg-ember text-primary-foreground shadow-[0_0_18px_-4px] shadow-ember",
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
