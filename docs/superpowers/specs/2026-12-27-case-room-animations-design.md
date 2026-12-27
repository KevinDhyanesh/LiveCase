# Case room animations

## Intent
KEV asked (2026-12-27) for four small animations, so the AI wait feels alive and the exhibit unlock becomes the demo moment.

## What was added
| Animation | Where | How it behaves |
| --- | --- | --- |
| Shimmer text | "Interviewer is thinking…" in the chat | A light band sweeps across the words. Replaces the three dots. |
| Skeleton and reveal | Exhibit panel | A grey placeholder shaped like the real table, then it blurs into the exhibit. |
| Number pop-in | Scorecard | The overall score, then each skill's score and bar, land one after another. |
| Text state swap | Above the scorecard | "Marking your maths…" blurs out and "Scorecard ready" blurs in. |

## Approaches
1. **CSS keyframes in globals.css: chosen.** The app already animates this way, and its reduced-motion rule covers new keyframes for free.
2. An animation library (Motion). Adds a download for four small effects.
3. JavaScript timers that hold the exhibit back. Slower, and the data could get stuck behind a timer.

## Rules
- The real content is in the page from the start. Animations only cover it, so nothing waits on them and screen readers get it at once.
- The skeleton plays once per exhibit, the first time it is seen. Resumed cases and switching between exhibits skip it.
- A new exhibit always comes to the front, even if the user had picked an older one. Before this, it stayed hidden behind the picked one.
- Scores land when they scroll into view, because the scorecard usually arrives below the visible chat.
