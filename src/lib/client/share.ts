import type { Current } from "./submitLetter";

export type Names = { supporter: string; me: string };
const NAMES_KEY = "pp:names";
const TITLE = "Can you check my letter?";

export function loadNames(): Names | null {
  try {
    const raw = localStorage.getItem(NAMES_KEY);
    return raw ? (JSON.parse(raw) as Names) : null;
  } catch {
    return null;
  }
}

export function saveNames(n: Names): void {
  localStorage.setItem(NAMES_KEY, JSON.stringify(n));
}

export type ShareResult = { ok: true; id: string; url: string; shared: boolean } | { ok: false };

/** Create the share (once per letter) and open the phone's share sheet when there is one. */
export async function shareLetter(current: Current, names: Names, origin: string): Promise<ShareResult> {
  let id = current.shareId;
  if (!id) {
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          card: current.card,
          imageBase64: current.imageBase64,
          supporterName: names.supporter,
          personName: names.me,
        }),
      });
      if (!res.ok) return { ok: false };
      id = ((await res.json()) as { id: string }).id;
    } catch {
      return { ok: false };
    }
  }
  const url = `${origin}/s/${id}`;
  let shared = false;
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title: TITLE, text: TITLE, url });
      shared = true;
    } catch {
      shared = false; // user closed the sheet; the copy button still works
    }
  }
  return { ok: true, id, url, shared };
}
