import type { Checkpoint } from "@/server/cases/schema";

// Finds the last number in the candidate's text, in ₹ crore or %.
// "1,440" -> 1440, "₹286 crore" -> 286, "28,600 lakh" -> 286 (100 lakh = 1 crore).
// A number glued to letters before it ("FY27", "Q2") is a label, not an answer, so it is skipped.
const NUMBER = /(^|[^\w.])(-?)(\d{1,3}(?:,\d{2,3})+|\d+)(\.\d+)?\s*(lakhs?|lacs?)?/gi;

export function parseNumber(text: string): number | null {
  let last: number | null = null;
  for (const m of text.matchAll(NUMBER)) {
    const [, , minus, whole, frac = "", lakh] = m;
    let n = Number(whole.replace(/,/g, "") + frac);
    if (minus) n = -n;
    if (lakh) n = n / 100;
    if (Number.isFinite(n)) last = n;
  }
  return last;
}

export function checkAnswer(cp: Checkpoint, value: number): boolean {
  // Small epsilon so 17.3 vs 17.1 ± 0.2 isn't lost to floating point.
  return Math.abs(value - cp.answer) <= cp.tolerance + 1e-9;
}
