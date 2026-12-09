import type { ScamLevel } from "@/lib/card/schema";
import { t, type Lang } from "@/lib/i18n";

export const VERDICTS = ["go_ahead", "wait", "scam", "real"] as const;
export type Verdict = (typeof VERDICTS)[number];

export function allowedVerdicts(level: ScamLevel): Verdict[] {
  return level === "no_signs" ? ["go_ahead", "wait"] : ["scam", "real", "wait"];
}

export type VerdictView = { verdict: Verdict; note?: string } | "waiting";
type Tone = "green" | "yellow" | "red";

const VERDICT_TONE: Record<Verdict, Tone> = { scam: "red", real: "green", go_ahead: "green", wait: "yellow" };

export function verdictMessage(v: Verdict, name: string, lang?: Lang): { tone: Tone; text: string } {
  return { tone: VERDICT_TONE[v], text: t(lang).verdict[v](name) };
}

const VERDICT_ICON = { scam: "warning", real: "nothing_to_do", go_ahead: "nothing_to_do", wait: "question" } as const;

/** What the person's card shows for the current share state (spec §5.7). */
export function bannerFor(
  view: VerdictView | null,
  name: string,
  level: ScamLevel = "no_signs",
  lang?: Lang,
): {
  banner: { tone: Tone; icon: (typeof VERDICT_ICON)[Verdict]; text: string } | undefined;
  notes: string[];
  hideCall: boolean;
} {
  // A flagged letter's phone number may be the scammer's: hide it until the supporter says it is real.
  const flagged = level !== "no_signs";
  if (!view) return { banner: undefined, notes: [], hideCall: flagged };
  if (view === "waiting") return { banner: undefined, notes: [t(lang).waiting(name)], hideCall: flagged };
  const m = verdictMessage(view.verdict, name, lang);
  return {
    banner: { tone: m.tone, icon: VERDICT_ICON[view.verdict], text: m.text },
    notes: view.note ? [t(lang).note(name, view.note)] : [],
    hideCall: view.verdict === "scam" || (flagged && view.verdict === "wait"),
  };
}
