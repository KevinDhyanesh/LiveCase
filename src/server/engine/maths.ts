import type { Checkpoint } from "@/server/cases/schema";

// "comparison" marks a number the candidate cites as a baseline ("down from 18.5%", "vs 7,336"),
// so it isn't mistaken for their answer.
type NumberToken = { value: number; percent: boolean; crore: boolean; comparison: boolean };
const COMPARISON_BEFORE = /\b(from|vs\.?|versus|was|compared (to|with)|against)\s*$/i;

// One number with what's around it: "₹286 crore", "Rs.286", "17.1%", "28,600 lakh", "1,440".
// The lookbehind skips numbers glued to letters ("FY27", "Q2"): those are labels, not answers.
const NUMBER =
  /(?<![\w.])(₹\s*|rs\.?\s*)?(-?)(\d{1,3}(?:,\d{2,3})+|\d+)(\.\d+)?\s*(%|percent\b|per cent\b|crores?\b|cr\b|lakhs?\b|lacs?\b)?/gi;

export function extractNumbers(text: string): NumberToken[] {
  const out: NumberToken[] = [];
  for (const m of text.matchAll(NUMBER)) {
    const [, rupee, minus, whole, frac = "", suffix = ""] = m;
    let value = Number(whole.replace(/,/g, "") + frac);
    if (!Number.isFinite(value)) continue;
    if (minus) value = -value;
    const s = suffix.toLowerCase();
    const lakh = s.startsWith("lakh") || s.startsWith("lac");
    if (lakh) value /= 100; // 100 lakh = 1 crore
    out.push({
      value,
      percent: s === "%" || s.startsWith("per"),
      crore: Boolean(rupee) || lakh || s.startsWith("cr"),
      comparison: COMPARISON_BEFORE.test(text.slice(Math.max(0, m.index - 20), m.index)),
    });
  }
  return out;
}

/** The last number in the text, ignoring units. */
export function parseNumber(text: string): number | null {
  return extractNumbers(text).at(-1)?.value ?? null;
}

/**
 * The candidate's answer for a checkpoint in the given unit, or null.
 * Prefers a number written with that unit ("17.1%", "₹286 crore"), so
 * "17.1%, down from 18.5% last year" reads as 17.1. A question is never an answer.
 */
export function parseAnswer(text: string, unit: "%" | "cr"): number | null {
  if (text.trim().endsWith("?")) return null;
  const all = extractNumbers(text);
  const answers = all.filter((t) => !t.comparison);
  const tokens = answers.length ? answers : all;
  const wantPercent = unit === "%";
  const withUnit = tokens.filter((t) => (wantPercent ? t.percent : t.crore));
  if (withUnit.length) return withUnit.at(-1)!.value;
  const plain = tokens.filter((t) => !t.percent && !t.crore);
  return plain.at(-1)?.value ?? null;
}

export function checkAnswer(cp: Checkpoint, value: number): boolean {
  // Small epsilon so 17.3 vs 17.1 ± 0.2 isn't lost to floating point.
  return Math.abs(value - cp.answer) <= cp.tolerance + 1e-9;
}
