import type { ScamLevel } from "@/lib/card/schema";

export const VERDICTS = ["go_ahead", "wait", "scam", "real"] as const;
export type Verdict = (typeof VERDICTS)[number];

export function allowedVerdicts(level: ScamLevel): Verdict[] {
  return level === "no_signs" ? ["go_ahead", "wait"] : ["scam", "real", "wait"];
}

export type VerdictView = { verdict: Verdict; note?: string } | "waiting";
type Tone = "green" | "yellow" | "red";

export function verdictMessage(v: Verdict, name: string): { tone: Tone; text: string } {
  switch (v) {
    case "scam":
      return { tone: "red", text: `${name} says: this is a scam. Don't pay. Throw it away.` };
    case "real":
      return { tone: "green", text: `${name} says: this letter is real. You can do it.` };
    case "go_ahead":
      return { tone: "green", text: `${name} says: this card is right. You can do it.` };
    case "wait":
      return { tone: "yellow", text: `${name} wants to talk before you do anything.` };
  }
}

const VERDICT_ICON = { scam: "warning", real: "nothing_to_do", go_ahead: "nothing_to_do", wait: "question" } as const;

/** What the person's card shows for the current share state (spec §5.7). */
export function bannerFor(
  view: VerdictView | null,
  name: string,
  level: ScamLevel = "no_signs",
): {
  banner: { tone: Tone; icon: (typeof VERDICT_ICON)[Verdict]; text: string } | undefined;
  notes: string[];
  hideCall: boolean;
} {
  // A flagged letter's phone number may be the scammer's: hide it until the supporter says it is real.
  const flagged = level !== "no_signs";
  if (!view) return { banner: undefined, notes: [], hideCall: flagged };
  if (view === "waiting") return { banner: undefined, notes: [`Waiting for ${name}…`], hideCall: flagged };
  const m = verdictMessage(view.verdict, name);
  return {
    banner: { tone: m.tone, icon: VERDICT_ICON[view.verdict], text: m.text },
    notes: view.note ? [`${name}'s note: “${view.note}”`] : [],
    hideCall: view.verdict === "scam" || (flagged && view.verdict === "wait"),
  };
}
