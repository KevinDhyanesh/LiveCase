"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";

type Point = { sessionId: string; scoredAt: number; overall: number; caseTitle: string; company: string };
type Skill = { id: string; label: string; average: number };

const axis = { stroke: "var(--muted-foreground)", fontSize: 12 };
const fmtDay = (ms: number) => new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function ProgressCharts({ history, skills }: { history: Point[]; skills: Skill[] }) {
  const line = history.map((h, i) => ({ ...h, n: i + 1, day: fmtDay(h.scoredAt) }));
  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[3fr_2fr]">
      <section className="rounded-2xl border border-border bg-card p-6" aria-label="Overall score over time">
        <h2 className="font-display text-2xl">Overall score over time</h2>
        <LineChart responsive data={line} style={{ width: "100%", height: 260 }} margin={{ top: 16, right: 16, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="day" tick={axis} tickLine={false} axisLine={false} />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={axis} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
            formatter={(v) => [`${Number(v).toFixed(1)} / 5`, "Overall"]}
            labelFormatter={(_, payload) => (payload?.[0]?.payload ? `${payload[0].payload.company}, ${payload[0].payload.day}` : "")}
          />
          <Line type="monotone" dataKey="overall" stroke="var(--accent-brand)" strokeWidth={2.5} dot={{ r: 4, fill: "var(--accent-brand)" }} />
        </LineChart>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6" aria-label="Average by skill">
        <h2 className="font-display text-2xl">Average by skill (last 5 cases)</h2>
        <BarChart responsive data={skills} layout="vertical" style={{ width: "100%", height: 260 }} margin={{ top: 16, right: 24, bottom: 0, left: 24 }}>
          <CartesianGrid stroke="var(--border)" horizontal={false} />
          <XAxis type="number" domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={axis} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="label" tick={axis} tickLine={false} axisLine={false} width={96} />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
            formatter={(v) => [`${Number(v).toFixed(1)} / 5`, "Average"]}
          />
          <Bar dataKey="average" fill="var(--accent-brand)" radius={[0, 4, 4, 0]} barSize={18} />
        </BarChart>
      </section>
    </div>
  );
}
