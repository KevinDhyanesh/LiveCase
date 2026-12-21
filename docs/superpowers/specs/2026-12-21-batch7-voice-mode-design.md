# Batch 7: Voice mode

## Intent
Real case interviews are spoken. Voice mode lets the candidate talk to the interviewer and hear its replies, so practice feels like the real thing. KEV asked for it on 2026-12-21 ("Add voice mode ... do all this").

## Goals
- Speak your answer instead of typing: a mic button in the case room turns speech into text in the message box.
- Hear the interviewer: replies can be read aloud.
- A hands-free mode: when you stop talking, your answer is sent on its own, and the reply is spoken back. This is the "real interview" loop.
- Works on a phone as well as a laptop.

## Non-goals
- No change to the server, the interviewer, the stages, scoring or maths checking. Voice only changes how text gets in and out.
- No recording or storing of audio.
- No paid speech service.

## Anti-goals
- Voice must never send something the candidate didn't mean to: outside hands-free mode, speech only fills the box, and the candidate presses send.
- It must not break typing. Everything still works with voice off or unsupported.
- No surprise sound: reading aloud is off until the candidate turns it on.

## Approaches
1. **Browser speech (Web Speech API): chosen.** Speech recognition and speech synthesis are built into Chrome, Edge and Safari. It's free, needs no keys or server changes, and works on Android Chrome and iOS Safari. Trade-offs: Firefox has no speech recognition, so the mic is hidden there. Chrome sends the audio to Google's speech service to transcribe it, so the UI says so.
2. Gemini Live API (audio in and out over a WebSocket). Truly natural voice, but it needs a server-side token relay, has per-minute costs beyond the free tier, and would bypass the existing turn pipeline (leak guard, maths checks). Too heavy for this batch.
3. Upload recorded audio to Gemini for transcription. Adds latency and quota use on every turn for no gain over approach 1.

## Design
- `src/lib/voice.ts` (pure, tested):
  - `mergeTranscript(base, finalText, interim)` combines what was already typed with what's being heard.
  - `toSpeakable(text)` strips markdown symbols, turns "₹" into "rupees" and "%" into "percent", and drops source brackets, so the reply reads naturally.
  - `pickVoice(voices, prefer)` picks an English voice, Indian English first, then British, then any English.
  - `shouldAutoSend(text, handsFree)` only auto-sends real words, never an empty or 1-character result.
- `src/components/case-room/use-voice.ts` is a hook wrapping `SpeechRecognition` and `speechSynthesis` with feature detection. It exposes `supported`, `listening`, `start`, `stop`, `speak` and `cancelSpeech`.
- Case room UI:
  - A mic button beside send shows its state as a pulsing ring while listening.
  - A "Voice" settings row has two toggles: "Read replies aloud" and "Hands-free". They're saved in localStorage.
  - Interim words appear live in the message box.
  - Pressing Esc or the mic again stops listening.
  - Speaking stops if the candidate starts talking or typing.
  - When the browser can't do speech recognition, the mic is replaced by a one-line note.
- Accessibility: the mic button has `aria-pressed` and a label, the listening state is announced via `role=status`, and reduced motion removes the pulse.

## Left to the builder
Exact icons and copy. Silence timeout: the browser's own end-of-speech detection is used, with `continuous=false`.
