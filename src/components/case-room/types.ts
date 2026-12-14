// Shapes the browser receives from the API. Type-only imports: no server code ships to the client.
export type { PublicCase, PublicExhibit } from "@/server/cases/public";
export type { TurnResult } from "@/server/interviewer/turn";
export type { Stage } from "@/server/engine/stages";
export type { Scorecard } from "@/server/scorecard/build";

export type ChatMessage = { role: "interviewer" | "candidate"; text: string };
