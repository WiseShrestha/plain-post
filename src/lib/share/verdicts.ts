import type { ScamLevel } from "@/lib/card/schema";

export const VERDICTS = ["go_ahead", "wait", "scam", "real"] as const;
export type Verdict = (typeof VERDICTS)[number];

export function allowedVerdicts(level: ScamLevel): Verdict[] {
  return level === "no_signs" ? ["go_ahead", "wait"] : ["scam", "real", "wait"];
}
