import type { IconKey, LetterCard } from "./schema";

export type RowTone = "banner" | "reason" | "body" | "unsure";
export type Row = { key: string; icon: IconKey; text: string; tone: RowTone };

import { t, type Lang } from "@/lib/i18n";

export const SCAM_BANNER = t("en").scamBanner;
export const NOTHING_TO_DO = t("en").nothingToDo;
export const UNREADABLE = t("en").unreadable;
export const NO_SIGNS = t("en").noSigns;

function ensureStop(s: string, lang?: Lang): string {
  const x = s.trim();
  return /[.!?।]$/.test(x) ? x : `${x}${t(lang).stop}`;
}

/** A letter flagged as a possible scam that no supporter has cleared yet. */
export function isFlagged(card: LetterCard, opts: CardOpts = {}): boolean {
  return card.scam.level !== "no_signs" && !opts.cleared;
}

export type CardOpts = { /** The supporter said "real" or "go ahead". */ cleared?: boolean };

function deadlineText(card: LetterCard, flagged: boolean): string | null {
  if (!card.deadline) return null;
  const when = card.deadline.plain;
  const s = t(card.lang);
  if (flagged) return s.flaggedDeadline(when);
  if (card.kind === "appointment") return s.appointment(when);
  if (card.money) return s.payBy(when);
  return s.doBy(when);
}

/**
 * Every sentence the card shows, in display order. The card and read-aloud both use this,
 * so what is spoken is exactly what is on screen. A banner row (scam warning, or a supporter
 * verdict passed in as `bannerOverride`) always comes first.
 */
export function cardRows(
  card: LetterCard,
  bannerOverride?: { text: string; icon: IconKey },
  opts: CardOpts = {},
): Row[] {
  if (!card.readable) return [];
  const flagged = isFlagged(card, opts);
  const s = t(card.lang);
  const stop = (x: string) => ensureStop(x, card.lang);
  const rows: Row[] = [];
  if (bannerOverride) {
    rows.push({ key: "banner", icon: bannerOverride.icon, text: bannerOverride.text, tone: "banner" });
  } else if (card.scam.level !== "no_signs") {
    rows.push({ key: "banner", icon: "warning", text: s.scamBanner[card.scam.level], tone: "banner" });
    card.scam.reasons.forEach((r, i) => rows.push({ key: `reason-${i}`, icon: "warning", text: stop(r), tone: "reason" }));
  }
  if (card.sender.plain) rows.push({ key: "sender", icon: "letter", text: s.sender(card.sender.plain), tone: "body" });
  if (card.summary) rows.push({ key: "summary", icon: "letter", text: stop(card.summary), tone: "body" });
  if (card.actions.length === 0) rows.push({ key: "nothing", icon: "nothing_to_do", text: s.nothingToDo, tone: "body" });
  card.actions.forEach((a, i) => rows.push({ key: `action-${i}`, icon: a.icon, text: stop(a.text), tone: "body" }));
  const d = deadlineText(card, flagged);
  if (d) rows.push({ key: "deadline", icon: card.kind === "appointment" ? "appointment" : "deadline", text: d, tone: "body" });
  if (card.money) rows.push({ key: "money", icon: "money", text: s.amount(card.money.plain), tone: "body" });
  if (card.contact) {
    const text = flagged
      ? s.flaggedContact
      : s.questions(stop(card.contact.plain));
    rows.push({ key: "contact", icon: "call", text, tone: "body" });
  }
  card.unsure.forEach((u, i) =>
    rows.push({ key: `unsure-${i}`, icon: "question", text: `${stop(u)} ${s.unsureSuffix}`, tone: "unsure" }),
  );
  return rows;
}
