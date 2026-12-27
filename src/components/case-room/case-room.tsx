"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUp, Mic, Square } from "lucide-react";
import { mergeTranscript, shouldAutoSend } from "@/lib/voice";
import { useVoice, type VoiceErrorCode } from "./use-voice";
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

// Voice settings live in localStorage, read through useSyncExternalStore so server and client agree.
const PREF_EVENT = "livecase-pref";
function usePref(key: string): [boolean, (v: boolean) => void] {
  const value = useSyncExternalStore(
    (cb) => {
      window.addEventListener(PREF_EVENT, cb);
      window.addEventListener("storage", cb);
      return () => {
        window.removeEventListener(PREF_EVENT, cb);
        window.removeEventListener("storage", cb);
      };
    },
    () => localStorage.getItem(key) === "1",
    () => false
  );
  const set = (v: boolean) => {
    localStorage.setItem(key, v ? "1" : "0");
    window.dispatchEvent(new Event(PREF_EVENT));
  };
  return [value, set];
}

const VOICE_ERRORS: Record<VoiceErrorCode, string> = {
  denied: "Microphone access is blocked. Allow it from the lock icon in the address bar, then try again.",
  "no-speech": "I didn't catch anything. Tap the mic and speak a little louder.",
  network: "Speech-to-text needs an internet connection. Check it and try again.",
  other: "Voice input stopped unexpectedly. Try again, or type instead.",
};

export function CaseRoom({ caseInfo, resumeId }: { caseInfo: PublicCase; resumeId?: string }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>("clarify");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [exhibits, setExhibits] = useState<PublicExhibit[]>([]);
  // Exhibits unlocked in this visit whose skeleton-to-exhibit reveal hasn't played yet.
  const [arriving, setArriving] = useState<string[]>([]);
  const [reveal, setReveal] = useState<TurnResult["reveal"]>();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  // Phone layout shows one panel at a time; `unseen` flags exhibits unlocked while on another panel.
  const [panel, setPanel] = useState<"chat" | "exhibits" | "notes">("chat");
  const [unseen, setUnseen] = useState(0);
  const started = useRef(false);
  const [readAloud, setReadAloud] = usePref("livecase.voice.readAloud");
  const [handsFree, setHandsFree] = usePref("livecase.voice.handsFree");
  const voiceBase = useRef("");
  const voice = useVoice({
    onHeard: (finalText, interim) => setInput(mergeTranscript(voiceBase.current, finalText, interim)),
    onDone: (finalText) => {
      const text = mergeTranscript(voiceBase.current, finalText, "");
      setInput(text);
      if (finalText && shouldAutoSend(text, handsFree)) void send(text);
    },
  });
  function startListening(base: string) {
    voiceBase.current = base;
    voice.start();
  }
  function toggleMic() {
    if (voice.listening) voice.stop();
    else startListening(input);
  }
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
    setArriving([]);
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

  async function send(override?: string) {
    const text = (override ?? input).trim();
    if (!text || !sessionId || sending || voice.listening) return;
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
      // Voice mode: read the reply aloud; in hands-free mode, listen for the next answer once it has been read.
      if (readAloud || handsFree) {
        const listenAgain = handsFree && turn.stage !== "done" && voice.canListen;
        voice.speak(turn.reply, listenAgain ? () => startListening("") : undefined);
      }
      setStage(turn.stage);
      if (turn.newExhibits.length) {
        setExhibits((e) => [...e, ...turn.newExhibits]);
        setArriving((a) => [...a, ...turn.newExhibits.map((e) => e.id)]);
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
          <div className="relative min-h-0 flex-1 space-y-4 overflow-auto p-4 sm:p-5" aria-live="polite">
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
              <div className="pop-in w-fit border-l-2 border-ink bg-muted px-4 py-3 text-[15px]" role="status">
                <span className="shimmer-text">Interviewer is thinking…</span>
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

          {/* Voice mode: two switches, plus what the mic is doing */}
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1 border-t border-ink px-3 pt-2 text-xs">
            <span className="label mr-1 text-muted-foreground">Voice</span>
            {voice.canSpeak && (
              <VoiceToggle on={readAloud} onChange={(v) => { setReadAloud(v); if (!v) voice.cancelSpeech(); }}>
                Read replies aloud
              </VoiceToggle>
            )}
            {voice.canListen && voice.canSpeak && (
              <VoiceToggle on={handsFree} onChange={setHandsFree}>
                Hands-free
              </VoiceToggle>
            )}
            <p role="status" className="ml-auto text-muted-foreground">
              {voice.listening
                ? "Listening… pause when you're done."
                : voice.error
                  ? <span className="text-destructive">{VOICE_ERRORS[voice.error]}</span>
                  : !voice.canListen
                    ? "Speaking your answer works in Chrome, Edge and Safari."
                    : handsFree
                      ? "Hands-free: your answer sends when you stop talking."
                      : null}
            </p>
          </div>

          <form
            className="flex items-end gap-2 p-3 pt-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <textarea
              value={input}
              onChange={(e) => {
                voice.cancelSpeech();
                setInput(e.target.value);
              }}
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
            {voice.canListen && (
              <button
                type="button"
                onClick={toggleMic}
                disabled={!sessionId || done || sending}
                aria-pressed={voice.listening}
                aria-label={voice.listening ? "Stop listening" : "Speak your answer"}
                className={cn(
                  "relative grid size-12 shrink-0 place-items-center border border-ink transition-colors disabled:pointer-events-none disabled:opacity-40",
                  voice.listening ? "bg-ink text-paper" : "bg-card hover:bg-amber/30"
                )}
              >
                {voice.listening && <span aria-hidden className="mic-ring absolute inset-0 border-2 border-ember" />}
                {voice.listening ? <Square className="size-4" /> : <Mic className="size-5" />}
              </button>
            )}
            <button
              type="submit"
              disabled={!input.trim() || sending || !sessionId || done || voice.listening}
              aria-label="Send"
              className="btn-ember grid size-12 shrink-0 place-items-center disabled:pointer-events-none disabled:opacity-40"
            >
              <ArrowUp className="size-5" />
            </button>
          </form>
        </section>

        <div className={cn("min-h-0 flex-col gap-4", panel === "chat" ? "hidden lg:flex" : "flex")}>
          <div className={cn("min-h-0 flex-1 flex-col", panel === "notes" ? "hidden lg:flex" : "flex")}>
            <ExhibitPanel
              exhibits={exhibits}
              totalCount={caseInfo.exhibits.length}
              arriving={arriving}
              onArrived={(id) => setArriving((a) => a.filter((x) => x !== id))}
            />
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

/** A small on/off switch for the voice settings row. */
function VoiceToggle({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 border-b px-2 transition-colors",
        on ? "border-ink bg-ink text-paper" : "border-border text-muted-foreground hover:border-ink hover:text-foreground"
      )}
    >
      <span aria-hidden className={cn("size-2 border", on ? "border-paper bg-ember" : "border-current")} />
      {children}
    </button>
  );
}
