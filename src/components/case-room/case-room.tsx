"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { Wordmark } from "@/components/site/site-header";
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
  // Phone layout shows one panel at a time; `unseen` flags exhibits unlocked while on another panel.
  const [panel, setPanel] = useState<"chat" | "exhibits" | "notes">("chat");
  const [unseen, setUnseen] = useState(0);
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
      if (turn.newExhibits.length) {
        setExhibits((e) => [...e, ...turn.newExhibits]);
        setUnseen((n) => n + turn.newExhibits.length);
      }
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
      <header className="border-b border-ink bg-background/90 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
          <Wordmark />
          <div className="min-w-0 flex-1">
            <p className="font-display truncate text-2xl leading-tight">{caseInfo.title}</p>
            <p className="label text-muted-foreground">
              {caseInfo.company} / {caseInfo.caseType}
            </p>
          </div>
          <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
            <StageBar stage={stage} />
            <Timer startedAt={startedAt} targetMinutes={caseInfo.timerMinutes} stopped={done} />
          </div>
        </div>
        {/* Phone: one panel at a time */}
        <div role="group" aria-label="Case room panels" className="grid grid-cols-3 border-t border-ink lg:hidden">
          {(
            [
              ["chat", "Interview"],
              ["exhibits", `Exhibits${exhibits.length ? ` (${exhibits.length})` : ""}`],
              ["notes", "Notes"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={panel === id}
              onClick={() => {
                setPanel(id);
                if (id === "exhibits") setUnseen(0);
              }}
              className={cn(
                "relative min-h-11 text-sm transition-colors",
                panel === id ? "bg-ink text-paper" : "text-muted-foreground"
              )}
            >
              {label}
              {id === "exhibits" && unseen > 0 && panel !== "exhibits" && (
                <span className="absolute right-3 top-2 size-2 bg-ember typing-dot" aria-label="New exhibit" />
              )}
              <span
                aria-hidden
                className={cn("flare absolute inset-x-0 bottom-0 h-1 transition-transform duration-300", panel === id ? "scale-x-100" : "scale-x-0")}
              />
            </button>
          ))}
        </div>
      </header>

      <main id="main" className="grid min-h-0 flex-1 gap-4 p-3 sm:p-4 lg:grid-cols-[1.1fr_1fr]">
        <section
          className={cn("min-h-0 flex-col border border-ink bg-card", panel === "chat" ? "flex" : "hidden lg:flex")}
          aria-label="Interview"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-auto p-4 sm:p-5" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={cn("pop-in flex", m.role === "candidate" && "justify-end")}>
                <div
                  className={cn(
                    "max-w-[88%] whitespace-pre-wrap border-l-2 px-4 py-3 text-[15px] leading-relaxed",
                    m.role === "interviewer" ? "border-ink bg-muted" : "border-ember bg-amber/25"
                  )}
                >
                  <p className={cn("label mb-1", m.role === "interviewer" ? "text-muted-foreground" : "text-rust")}>
                    {m.role === "interviewer" ? "Interviewer" : "You"}
                  </p>
                  {m.text}
                </div>
              </div>
            ))}
            {sending && (
              <div className="pop-in flex w-fit items-center gap-1.5 border-l-2 border-ink bg-muted px-4 py-3" role="status">
                <span className="sr-only">Interviewer is thinking</span>
                {[0, 1, 2].map((d) => (
                  <span key={d} aria-hidden className="typing-dot size-2 bg-ember" style={{ animationDelay: `${d * 160}ms` }} />
                ))}
              </div>
            )}
            {reveal && (
              <div className="reveal border border-ink bg-background p-5 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-4xl uppercase leading-none">
                    The <span className="mark italic">answer.</span>
                  </h3>
                  <span className="stamp text-rust">Case closed</span>
                </div>
                <p className="mt-2 leading-relaxed">{reveal.rootCause}</p>
                <h4 className="label mt-5 text-muted-foreground">Worked maths</h4>
                <ul className="num mt-2 space-y-1.5 text-xs leading-relaxed">
                  {reveal.workedMaths.map((w) => (
                    <li key={w} className="border-l-2 border-ember pl-3">{w}</li>
                  ))}
                </ul>
                <h4 className="label mt-5 text-muted-foreground">Model answer</h4>
                <p className="mt-2 leading-relaxed text-muted-foreground">{reveal.modelAnswer}</p>
                <Button className="mt-5 min-h-11" variant="outline" onClick={() => void restart()}>Try the case again</Button>
              </div>
            )}
            {reveal && sessionId && <ScorecardCard key={sessionId} sessionId={sessionId} caseTitle={caseInfo.title} />}
            <div ref={bottom} />
          </div>

          {error && (
            <div role="alert" className="flex flex-wrap items-center gap-3 border-t border-border px-4 py-2 text-sm text-destructive">
              <p>{error}</p>
              {expired && (
                <Button size="sm" variant="outline" onClick={() => void restart()}>Start a new case</Button>
              )}
            </div>
          )}

          <form
            className="flex items-end gap-2 border-t border-ink p-3"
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
              placeholder={done ? "Case finished." : "Ask a question or share your thinking. Enter to send."}
              aria-label="Your message"
              className="min-h-12 flex-1 resize-none border-0 border-b border-ink bg-transparent px-1 py-2.5 text-[15px] outline-none transition-colors focus-visible:border-b-2 focus-visible:border-ember disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending || !sessionId || done}
              aria-label="Send"
              className="btn-ember grid size-12 shrink-0 place-items-center disabled:pointer-events-none disabled:opacity-40"
            >
              <ArrowUp className="size-5" />
            </button>
          </form>
        </section>

        <div className={cn("min-h-0 flex-col gap-4", panel === "chat" ? "hidden lg:flex" : "flex")}>
          <div className={cn("min-h-0 flex-1 flex-col", panel === "notes" ? "hidden lg:flex" : "flex")}>
            <ExhibitPanel exhibits={exhibits} totalCount={caseInfo.exhibits.length} />
          </div>
          <details open={panel === "notes" || undefined} className={cn("border border-ink bg-card", panel === "exhibits" && "hidden lg:block")}>
            <summary className="label min-h-11 cursor-pointer px-5 py-3.5">Scratchpad / rough working</summary>
            <textarea
              aria-label="Scratchpad"
              placeholder="Rough working. Only you can see this, and it isn't saved."
              className="num h-48 w-full resize-y border-t border-ink bg-[repeating-linear-gradient(transparent,transparent_27px,var(--border)_28px)] bg-transparent p-5 text-sm leading-7 outline-none"
            />
          </details>
        </div>
      </main>

      <footer className="hidden px-6 pb-3 text-xs text-muted-foreground lg:block">
        Simplified for practice. Not investment advice. Not affiliated with any consulting firm.
      </footer>
    </div>
  );
}
