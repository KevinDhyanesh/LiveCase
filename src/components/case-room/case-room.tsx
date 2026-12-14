"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StageBar } from "./stage-bar";
import { Timer } from "./timer";
import { ExhibitPanel } from "./exhibit-panel";
import { ScorecardCard } from "./scorecard-card";
import type { ChatMessage, PublicCase, PublicExhibit, Stage, TurnResult } from "./types";

type Loaded =
  | {
      ok: true;
      sessionId: string;
      stage: Stage;
      messages: ChatMessage[];
      exhibits: PublicExhibit[];
      reveal: TurnResult["reveal"];
      startedAt: number;
      isNew: boolean;
    }
  | { ok: false; error: string; expired: boolean };

// Fetching is kept apart from React state, so the mount effect only sets state after the response.
async function fetchNewSession(caseId: string): Promise<Loaded> {
  const res = await fetch("/api/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ caseId }),
  }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok) return { ok: false, error: data?.error ?? "Could not start the case. Is the dev server running?", expired: false };
  return {
    ok: true,
    sessionId: data.sessionId,
    stage: data.stage,
    messages: [{ role: "interviewer", text: data.opening }],
    exhibits: [],
    reveal: undefined,
    startedAt: Date.now(),
    isNew: true,
  };
}

async function fetchSavedSession(id: string): Promise<Loaded> {
  const res = await fetch(`/api/sessions/${encodeURIComponent(id)}`).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok) return { ok: false, error: data?.error ?? "Could not load that case.", expired: true };
  return { ok: true, ...data, isNew: false };
}

export function CaseRoom({ caseInfo, resumeId }: { caseInfo: PublicCase; resumeId?: string }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>("clarify");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [exhibits, setExhibits] = useState<PublicExhibit[]>([]);
  const [reveal, setReveal] = useState<TurnResult["reveal"]>();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const started = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);

  function apply(r: Loaded) {
    if (!r.ok) {
      setError(r.error);
      setExpired(r.expired);
      return;
    }
    setSessionId(r.sessionId);
    setStage(r.stage);
    setMessages(r.messages);
    setExhibits(r.exhibits);
    setReveal(r.reveal);
    setStartedAt(r.startedAt);
    // Put the session in the address bar, so a reload resumes this case instead of starting a new one.
    if (r.isNew) window.history.replaceState(null, "", `?session=${r.sessionId}`);
  }

  function restart() {
    setError(null);
    setExpired(false);
    void fetchNewSession(caseInfo.id).then(apply);
  }

  useEffect(() => {
    // React runs effects twice in development; only start (or load) one session.
    if (started.current) return;
    started.current = true;
    void (resumeId ? fetchSavedSession(resumeId) : fetchNewSession(caseInfo.id)).then(apply);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, reveal]);

  async function send() {
    const text = input.trim();
    if (!text || !sessionId || sending) return;
    setSending(true);
    setError(null);
    setMessages((m) => [...m, { role: "candidate", text }]);
    setInput("");
    try {
      const res = await fetch(`/api/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setExpired(res.status === 404);
        setMessages((m) => m.slice(0, -1));
        setInput(text);
        return;
      }
      const turn = data as TurnResult;
      setMessages((m) => [...m, { role: "interviewer", text: turn.reply }]);
      setStage(turn.stage);
      if (turn.newExhibits.length) setExhibits((e) => [...e, ...turn.newExhibits]);
      if (turn.reveal) setReveal(turn.reveal);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setMessages((m) => m.slice(0, -1));
      setInput(text);
    } finally {
      setSending(false);
    }
  }

  const done = stage === "done";

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border px-4 py-3">
        <Link href="/" className="font-mono text-sm font-semibold">LiveCase</Link>
        <Link href="/history" className="text-sm text-muted-foreground hover:text-foreground">Your cases</Link>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{caseInfo.title}</p>
          <p className="text-xs text-muted-foreground">{caseInfo.company} Â· {caseInfo.caseType}</p>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <StageBar stage={stage} />
          <Timer startedAt={startedAt} targetMinutes={caseInfo.timerMinutes} stopped={done} />
        </div>
      </header>

      <main className="grid min-h-0 flex-1 gap-4 p-4 lg:grid-cols-2">
        <section className="flex min-h-0 flex-col rounded-xl border border-border bg-card" aria-label="Interview">
          <div className="min-h-0 flex-1 space-y-4 overflow-auto p-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "candidate" && "justify-end")}>
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-sm leading-relaxed",
                    m.role === "interviewer" ? "bg-muted" : "bg-accent-brand/15"
                  )}
                >
                  <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {m.role === "interviewer" ? "Interviewer" : "You"}
                  </p>
                  {m.text}
                </div>
              </div>
            ))}
            {sending && <p className="text-sm text-muted-foreground">Interviewer is thinkingâ€¦</p>}
            {reveal && (
              <div className="rounded-xl border border-accent-brand/40 p-4 text-sm">
                <h3 className="font-semibold text-accent-brand">The answer</h3>
                <p className="mt-2">{reveal.rootCause}</p>
                <h4 className="mt-4 font-semibold">Worked maths</h4>
                <ul className="mt-1 list-disc space-y-1 pl-5 font-mono text-xs">
                  {reveal.workedMaths.map((w) => <li key={w}>{w}</li>)}
                </ul>
                <h4 className="mt-4 font-semibold">Model answer</h4>
                <p className="mt-1 text-muted-foreground">{reveal.modelAnswer}</p>
                <Button className="mt-4" variant="outline" onClick={() => void restart()}>Try the case again</Button>
              </div>
            )}
            {reveal && sessionId && <ScorecardCard key={sessionId} sessionId={sessionId} />}
            <div ref={bottom} />
          </div>

          {error && (
            <div role="alert" className="flex items-center gap-3 border-t border-border px-4 py-2 text-sm text-destructive">
              <p>{error}</p>
              {expired && (
                <Button size="sm" variant="outline" onClick={() => void restart()}>Start a new case</Button>
              )}
            </div>
          )}

          <form
            className="flex items-end gap-2 border-t border-border p-3"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              rows={2}
              maxLength={2000}
              disabled={!sessionId || done}
              placeholder={done ? "Case finished." : "Ask a question or share your thinking. Enter to send, Shift+Enter for a new line."}
              aria-label="Your message"
              className="min-h-11 flex-1 resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
            />
            <Button type="submit" size="icon-lg" disabled={!input.trim() || sending || !sessionId || done} aria-label="Send">
              <ArrowUp />
            </Button>
          </form>
        </section>

        <div className="flex min-h-0 flex-col gap-4">
          <ExhibitPanel exhibits={exhibits} totalCount={caseInfo.exhibits.length} />
          <details className="rounded-xl border border-border bg-card">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">Scratchpad</summary>
            <textarea
              aria-label="Scratchpad"
              placeholder="Rough working. Only you can see this, and it isn't saved."
              className="h-40 w-full resize-y border-t border-border bg-transparent p-4 font-mono text-sm outline-none"
            />
          </details>
        </div>
      </main>

      <footer className="px-4 pb-3 text-xs text-muted-foreground">
        Simplified for practice. Not investment advice. Not affiliated with any consulting firm.
      </footer>
    </div>
  );
}