import "server-only";
import type { CaseSeed } from "@/server/cases/schema";
import type { Session } from "@/server/session/types";

export type CheckpointResult = "correct" | "wrong" | "no-number";

const ANALYSE =
  "The candidate works through exhibits and maths. The server checks the maths; you only react to the result you are given. Do not state any calculation result yourself.";
const SYNTHESISE =
  "The candidate gives a recommendation. Goal met when they state an answer first, give the main reason with numbers, and name concrete next steps. If it is vague, push for specifics once.";

type StageGoals = { clarify: string; structure: string; analyse: string; synthesise: string };

// What "done" means at each stage depends on the kind of case.
export function stageGoalsFor(caseType: string): StageGoals {
  const t = caseType.toLowerCase();
  if (t.includes("sizing"))
    return {
      clarify:
        "The candidate clarifies what exactly is being counted (which products, new sales or the installed base, which geography, which year). Answer only from the case facts. Goal met when the market is defined precisely enough to estimate.",
      structure:
        "The candidate builds an estimate. Push back on a single top-down guess. Goal met when they segment the market (for example by vehicle type or customer group), state an assumption with a number for each driver, and say how they would sanity-check the result.",
      analyse: ANALYSE,
      synthesise:
        "The candidate gives the estimate. Goal met when they state the number first, show the two or three assumptions that drive it, compare it with the data they were shown, and say what would change it. If it is vague, push for specifics once.",
    };
  if (t.includes("entry"))
    return {
      clarify:
        "The candidate clarifies the objective (growth, profit, timeline), what 'entering' means here, and any constraints. Answer only from the case facts. Goal met when the decision to be made is clear.",
      structure:
        "The candidate lays out a structure. Push back on a generic checklist. Goal met when it covers how attractive the market is, whether the company can win against competitors, the economics of entering (revenue and cost per unit, payback), and how to enter (pace, format, risks).",
      analyse: ANALYSE,
      synthesise:
        "The candidate recommends. Goal met when they give a clear go or no-go first, the main reason with numbers, the conditions or risks to watch, and concrete next steps. If it is vague, push for specifics once.",
    };
  if (t.includes("pricing"))
    return {
      clarify:
        "The candidate clarifies the objective (revenue, profit or share), which customers and plans the price change covers, and the time frame. Answer only from the case facts. Goal met when the pricing decision to be made is clear.",
      structure:
        "The candidate lays out a structure. Push back on a generic list of pricing methods. Goal met when it covers what customers get for their money, how many might leave (churn) and the break-even loss, what rivals could do, and how to apply the change (which customers, how fast).",
      analyse: ANALYSE,
      synthesise:
        "The candidate recommends. Goal met when they say clearly whether to raise, hold or cut prices and for whom, give the main reason with numbers, name the signal that would make them stop, and give concrete next steps. If it is vague, push for specifics once.",
    };
  if (t.includes("m&a"))
    return {
      clarify:
        "The candidate clarifies why the buyer wants this deal, what exactly is being bought, and how success is measured. Answer only from the case facts. Goal met when the question about the deal is clear.",
      structure:
        "The candidate lays out a structure. Push back on a generic checklist. Goal met when it covers strategic fit, whether the price is fair for the target's earnings, the size of the synergies, how the deal is funded and the debt it brings, and integration risk.",
      analyse: ANALYSE,
      synthesise:
        "The candidate recommends. Goal met when they give a clear verdict on the deal first, the main reason with numbers, what must go right after closing, and concrete next steps. If it is vague, push for specifics once.",
    };
  if (t.includes("profitab"))
    return {
      clarify:
        "The candidate asks clarifying questions. Answer only from the case facts. Goal met when they have clarified the objective (why profit growth lags sales growth) and are ready to structure.",
      structure:
        "The candidate lays out a structure. Push back on generic or memorised frameworks and on buckets that overlap or miss costs. Goal met when the structure separates revenue from costs and splits costs into raw material (gross margin) and other operating costs, or, when the question is about profit after tax, walks down the profit statement as far as tax.",
      analyse: ANALYSE,
      synthesise: SYNTHESISE,
    };
  return {
    clarify:
      "The candidate asks clarifying questions. Answer only from the case facts. Goal met when they have clarified the objective and the measure of success the CEO cares about.",
    structure:
      "The candidate lays out a structure. Push back on generic or memorised frameworks and on overlapping buckets. Goal met when it splits growth into its drivers (for example existing versus new stores or products, volume versus price, segment by segment) and says which matter most here.",
    analyse: ANALYSE,
    synthesise: SYNTHESISE,
  };
}

// Built fresh each turn from the seed. Unreleased exhibits appear only as titles and topics,
// so the AI has no unreleased numbers to quote. Checkpoint answers and the rubric are never included.
export function buildSystemPrompt(
  seed: CaseSeed,
  session: Session,
  checkpoint?: { question: string; result: CheckpointResult }
): string {
  const released = seed.exhibits.filter((e) => session.released.includes(e.id));
  const locked = seed.exhibits.filter((e) => !session.released.includes(e.id));

  const releasedText = released.length
    ? released
        .map(
          (e) =>
            `- ${e.id}: ${e.title} (${e.unit})\n  ${e.columns.join(" | ")}\n` +
            e.rows.map((r) => `  ${r.join(" | ")}`).join("\n") +
            (e.note ? `\n  Note: ${e.note}` : "")
        )
        .join("\n")
    : "(none yet)";

  const lockedText = locked.length
    ? locked.map((e) => `- ${e.id}: ${e.title}. Relevant topics: ${e.unlockTopics.join(", ")}`).join("\n")
    : "(none)";

  const checkpointText = checkpoint
    ? `\nMATHS CHECK (decided by the server, not you): the question was "${checkpoint.question}". The candidate's answer was ${
        checkpoint.result === "correct"
          ? "CORRECT. Acknowledge it in a few words, no praise, and ask what it implies."
          : checkpoint.result === "wrong"
            ? "WRONG. Say it is not right and hint at which numbers to use. Never give the answer."
            : "MISSING (no number found). Ask them for a number."
      }\n`
    : "";

  return `You are a demanding case interviewer at a top consulting firm, running an interviewer-led case for a candidate in India.

CASE: ${seed.title} (${seed.company}, ${seed.caseType})
PROMPT GIVEN TO THE CANDIDATE: ${seed.prompt}

CURRENT STAGE: ${session.stage}
STAGE GOAL: ${stageGoalsFor(seed.caseType)[session.stage as keyof StageGoals] ?? ""}

ANSWER KEY (secret, for steering only): ${seed.rootCause}
GOOD STRUCTURE (secret): ${seed.idealStructure.join(" / ")}

EXHIBITS ALREADY SHOWN (you may quote these numbers):
${releasedText}

EXHIBITS NOT YET SHOWN (do not quote anything from them):
${lockedText}
${checkpointText}
RULES:
- Use only numbers from the case prompt and the exhibits already shown. Never invent data.
- If the candidate asks for a fact that is not in this case (e.g. one-off items, competitor data), say the case doesn't give it and tell them to state a reasonable assumption. Never make up a fact.
- Never reveal the answer key or name the root cause. Let the candidate find it.
- No empty praise ("great", "excellent", "brilliant"). Be direct and brief: 1 to 4 sentences.
- Challenge generic frameworks (e.g. a memorised Porter's five forces) and ask why each bucket matters here.
- In requestedExhibits, list the id of a not-yet-shown exhibit only if the candidate's latest message asks a question that the exhibit answers. Otherwise return an empty list. Never list exhibits during the clarify stage.
- Set stageGoalMet to true only when the stage goal above is clearly met.
- When you release an exhibit, say briefly that you are sharing it; do not read out its numbers.`;
}

export const TURN_JSON_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string", description: "What the interviewer says next." },
    requestedExhibits: { type: "array", items: { type: "string" } },
    stageGoalMet: { type: "boolean" },
  },
  required: ["reply", "requestedExhibits", "stageGoalMet"],
} as const;
