"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { pickVoice, toSpeakable } from "@/lib/voice";

// Minimal typing for the browser speech recogniser (Chrome/Edge/Safari expose it, sometimes prefixed).
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const noop = () => () => {};
/** True on the client only, so server and first client render agree. */
function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export type VoiceErrorCode = "denied" | "no-speech" | "network" | "other";

/**
 * Speech in (SpeechRecognition) and speech out (speechSynthesis).
 * onHeard gets the final and interim text for the current utterance; onDone fires once listening ends,
 * with everything heard, so the caller can decide whether to send it.
 */
export function useVoice({
  onHeard,
  onDone,
}: {
  onHeard: (finalText: string, interim: string) => void;
  onDone: (finalText: string) => void;
}) {
  const isClient = useIsClient();
  const canListen = isClient && !!recognitionCtor();
  const canSpeak = isClient && "speechSynthesis" in window;
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<VoiceErrorCode | null>(null);
  const rec = useRef<Recognition | null>(null);
  const heard = useRef("");
  const handlers = useRef({ onHeard, onDone });
  useEffect(() => {
    handlers.current = { onHeard, onDone };
  });

  const cancelSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const stop = useCallback(() => rec.current?.stop(), []);

  const start = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor || rec.current) return;
    cancelSpeech(); // never talk over the candidate
    setError(null);
    heard.current = "";
    const r = new Ctor();
    r.lang = "en-IN";
    r.interimResults = true;
    r.continuous = false; // the browser ends the turn when the candidate pauses
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) heard.current += `${res[0].transcript} `;
        else interim += res[0].transcript;
      }
      handlers.current.onHeard(heard.current, interim);
    };
    r.onerror = (e) => {
      setError(
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "denied"
          : e.error === "no-speech"
            ? "no-speech"
            : e.error === "network"
              ? "network"
              : e.error === "aborted"
                ? null
                : "other"
      );
    };
    r.onend = () => {
      rec.current = null;
      setListening(false);
      handlers.current.onDone(heard.current.trim());
    };
    rec.current = r;
    setListening(true);
    try {
      r.start();
    } catch {
      rec.current = null;
      setListening(false);
      setError("other");
    }
  }, [cancelSpeech]);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(toSpeakable(text));
    const voice = pickVoice(synth.getVoices());
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.rate = 1.02;
    if (onEnd) u.onend = onEnd;
    synth.speak(u);
  }, []);

  // Stop everything when the case room closes.
  useEffect(
    () => () => {
      rec.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    []
  );

  return { canListen, canSpeak, listening, error, start, stop, speak, cancelSpeech };
}
