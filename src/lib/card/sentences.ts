import type { IconKey, LetterCard } from "./schema";

export type RowTone = "banner" | "reason" | "body" | "unsure";
export type Row = { key: string; icon: IconKey; text: string; tone: RowTone };

export const SCAM_BANNER = {
  likely_scam: "This might be a scam. Do not pay yet.",
  be_careful: "Be careful. Check this letter with someone.",
} as const;
export const NOTHING_TO_DO = "You don't need to do anything.";
export const UNREADABLE = "I can't read this photo. Try again in better light.";
export const NO_SIGNS = "No warning signs found.";

function ensureStop(s: string): string {
  const t = s.trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

function deadlineText(card: LetterCard): string | null {
  if (!card.deadline) return null;
  const when = card.deadline.plain;
  if (card.kind === "appointment") return `Your appointment is on ${when}.`;
  if (card.money) return `Pay by ${when}.`;
  return `Do it by ${when}.`;
}

/**
 * Every sentence the card shows, in display order. The card and read-aloud both use this,
 * so what is spoken is exactly what is on screen. A banner row (scam warning, or a supporter
 * verdict passed in as `bannerOverride`) always comes first.
 */
export function cardRows(card: LetterCard, bannerOverride?: { text: string; icon: IconKey }): Row[] {
  if (!card.readable) return [];
  const rows: Row[] = [];
  if (bannerOverride) {
    rows.push({ key: "banner", icon: bannerOverride.icon, text: bannerOverride.text, tone: "banner" });
  } else if (card.scam.level !== "no_signs") {
    rows.push({ key: "banner", icon: "warning", text: SCAM_BANNER[card.scam.level], tone: "banner" });
    card.scam.reasons.forEach((r, i) => rows.push({ key: `reason-${i}`, icon: "warning", text: ensureStop(r), tone: "reason" }));
  }
  if (card.sender.plain) rows.push({ key: "sender", icon: "letter", text: `This letter is from ${card.sender.plain}.`, tone: "body" });
  if (card.summary) rows.push({ key: "summary", icon: "letter", text: ensureStop(card.summary), tone: "body" });
  if (card.actions.length === 0) rows.push({ key: "nothing", icon: "nothing_to_do", text: NOTHING_TO_DO, tone: "body" });
  card.actions.forEach((a, i) => rows.push({ key: `action-${i}`, icon: a.icon, text: ensureStop(a.text), tone: "body" }));
  const d = deadlineText(card);
  if (d) rows.push({ key: "deadline", icon: card.kind === "appointment" ? "appointment" : "deadline", text: d, tone: "body" });
  if (card.money) rows.push({ key: "money", icon: "money", text: `The amount is ${card.money.plain}.`, tone: "body" });
  if (card.contact) rows.push({ key: "contact", icon: "call", text: `Questions? ${ensureStop(card.contact.plain)}`, tone: "body" });
  card.unsure.forEach((u, i) =>
    rows.push({ key: `unsure-${i}`, icon: "question", text: `${ensureStop(u)} Ask someone about this part.`, tone: "unsure" }),
  );
  return rows;
}
