import type { LetterCard } from "@/lib/card/schema";
import { resizeToJpeg } from "@/lib/image/resize";
import { loadLang } from "@/lib/i18n";

export const CURRENT_KEY = "pp:current";
export type Current = { card: LetterCard; imageBase64: string; shareId?: string; todoId?: string };

const TRY_ANOTHER = "Please try a different photo.";
const SHOW_SOMEONE = "I can't read this letter. Please show someone you trust.";

export function messageForStatus(status: number): string {
  if (status === 429) return "Too many letters right now. Try again in an hour.";
  if (status === 422 || status >= 500) return SHOW_SOMEONE;
  return TRY_ANOTHER;
}

/** Resize a photo, send it to /api/read, and keep the result for the letter page. */
export async function submitLetter(file: Blob): Promise<{ ok: true } | { ok: false; message: string }> {
  const resized = await resizeToJpeg(file);
  if ("error" in resized) return { ok: false, message: TRY_ANOTHER };
  let res: Response;
  try {
    res = await fetch("/api/read", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ imageBase64: resized.base64, mediaType: resized.mediaType, lang: loadLang() }),
    });
  } catch {
    return { ok: false, message: SHOW_SOMEONE };
  }
  if (!res.ok) return { ok: false, message: messageForStatus(res.status) };
  const card = (await res.json()) as LetterCard;
  const current: Current = { card, imageBase64: resized.base64 };
  sessionStorage.setItem(CURRENT_KEY, JSON.stringify(current));
  return { ok: true };
}

export function loadCurrent(): Current | null {
  try {
    const raw = sessionStorage.getItem(CURRENT_KEY);
    return raw ? (JSON.parse(raw) as Current) : null;
  } catch {
    return null;
  }
}

export function saveCurrent(c: Current): void {
  sessionStorage.setItem(CURRENT_KEY, JSON.stringify(c));
}
