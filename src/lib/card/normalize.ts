import type { LetterCard } from "./schema";

/**
 * Safety and correctness rules applied in code to every card the model returns,
 * so they hold even when the model ignores the prompt.
 */

export const SUMMARY_FALLBACK = "Ask someone you trust to read this letter with you.";
export const DATE_UNSURE = "I could not read the date clearly. Check it on the letter with someone.";

// The app never tells anyone a letter is safe; "unsafe" and "safety" are fine.
const SAFE = /\bsafe(ly)?\b/i;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAY_RE = new RegExp(`\\b(${WEEKDAYS.join("|")})\\b`, "i");

function dropSafeSentences(text: string): string {
  const sentences = text.match(/[^.!?]+[.!?]*/g) ?? [];
  return sentences
    .filter((s) => !SAFE.test(s))
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" ");
}

function cleanList(list: string[]): string[] {
  return list.map(dropSafeSentences).filter(Boolean);
}

/** The weekday of a real YYYY-MM-DD date, or null if it isn't one. */
export function weekdayOf(iso: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return WEEKDAYS[date.getUTCDay()];
}

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export function normalizeCard(input: LetterCard): LetterCard {
  const card = structuredClone(input);

  card.summary = dropSafeSentences(card.summary) || (card.readable ? SUMMARY_FALLBACK : "");
  card.sender.plain = dropSafeSentences(card.sender.plain);
  card.actions = card.actions.filter((a) => !SAFE.test(a.text));
  card.unsure = cleanList(card.unsure);
  card.scam.reasons = cleanList(card.scam.reasons);
  if (card.money) card.money.plain = dropSafeSentences(card.money.plain);
  if (card.contact) card.contact.plain = dropSafeSentences(card.contact.plain);

  if (card.deadline) {
    const weekday = weekdayOf(card.deadline.date);
    if (!weekday) {
      card.deadline = null;
      card.unsure.push(DATE_UNSURE);
    } else {
      if (card.deadline.time !== null && !HHMM.test(card.deadline.time)) card.deadline.time = null;
      card.deadline.plain = dropSafeSentences(card.deadline.plain.replace(WEEKDAY_RE, weekday));
    }
  }
  return card;
}
