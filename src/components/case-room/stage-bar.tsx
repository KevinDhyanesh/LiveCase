import { cn } from "@/lib/utils";
import type { Stage } from "./types";

const STEPS: { id: Stage; label: string }[] = [
  { id: "clarify", label: "Clarify" },
  { id: "structure", label: "Structure" },
  { id: "analyse", label: "Analyse" },
  { id: "synthesise", label: "Synthesise" },
];
const ORDER: Stage[] = ["clarify", "structure", "analyse", "synthesise", "done"];

export function StageBar({ stage }: { stage: Stage }) {
  const current = ORDER.indexOf(stage);
  return (
    <ol className="flex items-center gap-1.5" aria-label="Case stages">
      {STEPS.map((step, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li
            key={step.id}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium",
              state === "current" && "bg-accent-brand text-black",
              state === "done" && "bg-muted text-foreground",
              state === "todo" && "text-muted-foreground"
            )}
          >
            <span className="font-mono">{i + 1}</span> {step.label}
          </li>
        );
      })}
    </ol>
  );
}
