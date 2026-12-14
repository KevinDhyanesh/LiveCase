"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

export function Timer({ startedAt, targetMinutes, stopped }: { startedAt: number | null; targetMinutes: number; stopped: boolean }) {
  // Starts at 0 and ticks from an effect, so the page can be prerendered (no clock read at render time).
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (stopped || startedAt === null) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [startedAt, stopped]);

  const elapsed = startedAt === null ? 0 : Math.max(0, Math.floor((now - startedAt) / 1000));
  const over = elapsed > targetMinutes * 60;

  return (
    <div className="font-mono text-sm tabular-nums" aria-label="Time elapsed">
      <span className={cn(over && "text-accent-brand")}>
        {pad(Math.floor(elapsed / 60))}:{pad(elapsed % 60)}
      </span>
      <span className="text-muted-foreground"> / {pad(targetMinutes)}:00</span>
    </div>
  );
}
