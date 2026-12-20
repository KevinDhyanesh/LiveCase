"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";

type Point = { sessionId: string; scoredAt: number; overall: number; caseTitle: string; company: string };
type Skill = { id: string; label: string; average: number };

const axis = { stroke: "var(--muted-foreground)", fontSize: 12 };
const fmtDay = (ms: number) => new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function ProgressCharts({ history, skills }: { history: Point[]; skills: Skill[] }) {
  const line = history.map((h, i) => ({ ...h, n: i + 1, day: fmtDay(h.scoredAt) }));
  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[3fr_2fr]">
      <section className="border border-ink bg-card p-6" aria-label="Overall score over time">
        <h2 className="font-display text-3xl">Overall score over time</h2>
        <AreaChart responsive data={line} style={{ width: "100%", height: 260 }} margin={{ top: 16, right: 16, bottom: 0, left: -16 }}>
          <defs>
            <linearGradient id="lc-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--ember)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--ember)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="day" tick={axis} tickLine={false} axisLine={false} />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={axis} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--ink)", borderRadius: 0, fontSize: 12 }}
            formatter={(v) => [`${Number(v).toFixed(1)} / 5`, "Overall"]}
            labelFormatter={(_, payload) => (payload?.[0]?.payload ? `${payload[0].payload.company}, ${payload[0].payload.day}` : "")}
          />
          <Area type="monotone" dataKey="overall" stroke="var(--ink)" strokeWidth={2} fill="url(#lc-area)" dot={{ r: 4, fill: "var(--ember)", stroke: "var(--ink)", strokeWidth: 1 }} activeDot={{ r: 6, fill: "var(--ember)", stroke: "var(--ink)" }} />
        </AreaChart>
      </section>

      <section className="border border-ink bg-card p-6" aria-label="Average by skill">
        <h2 className="font-display text-3xl">Average by skill (last 5 cases)</h2>
        <BarChart responsive data={skills} layout="vertical" style={{ width: "100%", height: 260 }} margin={{ top: 16, right: 24, bottom: 0, left: 24 }}>
          <defs>
            <linearGradient id="lc-flare" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--amber)" />
              <stop offset="100%" stopColor="var(--ember)" />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" horizontal={false} />
          <XAxis type="number" domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={axis} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="label" tick={axis} tickLine={false} axisLine={false} width={96} />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--ink)", borderRadius: 0, fontSize: 12 }}
            formatter={(v) => [`${Number(v).toFixed(1)} / 5`, "Average"]}
          />
          <Bar dataKey="average" fill="url(#lc-flare)" stroke="var(--ink)" strokeWidth={1} barSize={18} />
        </BarChart>
      </section>
    </div>
  );
}
