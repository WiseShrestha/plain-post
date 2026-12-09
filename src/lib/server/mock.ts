import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { billFixture, scamFixture, appointmentFixture, infoOnlyFixture, unreadableFixture, hiBillFixture, hiScamFixture } from "@/lib/card/fixtures";
import type { Lang } from "@/lib/i18n";
import type { LetterCard } from "@/lib/card/schema";

/**
 * Offline demo mode for practising without an API key or Redis.
 * PP_MOCK_CARD=bill|scam|appointment|info|unreadable makes /api/read return that canned card,
 * and sharing uses a temp file. Never set it in production.
 */
const CARDS: Record<string, LetterCard> = {
  bill: billFixture, scam: scamFixture, appointment: appointmentFixture, info: infoOnlyFixture, unreadable: unreadableFixture,
};
const HI_CARDS: Record<string, LetterCard> = { bill: hiBillFixture, scam: hiScamFixture };

export function mockCard(lang: Lang = "en"): LetterCard | null {
  const key = process.env.PP_MOCK_CARD;
  if (!key) return null;
  if (process.env.VERCEL_ENV === "production") {
    console.warn("PP_MOCK_CARD is set in production and is ignored. Remove it.");
    return null;
  }
  return (lang === "hi" ? HI_CARDS[key] : undefined) ?? CARDS[key] ?? null;
}

// A temp file, because Next renders pages and route handlers in separate workers.
const FILE = join(tmpdir(), "plain-post-demo-store.json");
function readAll(): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(FILE, "utf8"));
  } catch {
    return {};
  }
}
export const memoryRedis = {
  async get<T>(key: string): Promise<T | null> {
    return (readAll()[key] as T) ?? null;
  },
  async set(key: string, value: unknown, opts?: { nx?: true; ex?: number }): Promise<"OK" | null> {
    if (opts?.nx && key in readAll()) return null;
    writeFileSync(FILE, JSON.stringify({ ...readAll(), [key]: value }));
    return "OK";
  },
};
