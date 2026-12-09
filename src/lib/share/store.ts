import type { LetterCard } from "@/lib/card/schema";
import { getRedis } from "@/lib/server/redis";
import { allowedVerdicts, type Verdict } from "./verdicts";

export const SHARE_TTL_SECONDS = 30 * 24 * 60 * 60;

export type ShareResponse = { verdict: Verdict; note?: string; at: string };
export type Share = {
  card: LetterCard;
  imageBase64: string;
  supporterName: string;
  personName: string;
  response: ShareResponse | null;
};

/** The two Redis calls the store needs; the real Upstash client satisfies it. */
export type ShareRedis = {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, opts?: { ex: number } | { keepTtl: true }): Promise<unknown>;
};

export class StorageUnavailableError extends Error {}

function store(redis?: ShareRedis | null): ShareRedis {
  const r = redis ?? (getRedis() as unknown as ShareRedis | null);
  if (!r) throw new StorageUnavailableError("Sharing needs Upstash Redis env vars");
  return r;
}

const key = (id: string) => `share:${id}`;

export async function createShare(s: Omit<Share, "response">, redis?: ShareRedis | null): Promise<string> {
  const id = crypto.randomUUID();
  await store(redis).set(key(id), { ...s, response: null } satisfies Share, { ex: SHARE_TTL_SECONDS });
  return id;
}

export async function getShare(id: string, redis?: ShareRedis | null): Promise<Share | null> {
  return store(redis).get<Share>(key(id));
}

export async function respond(
  id: string,
  verdict: Verdict,
  note: string | undefined,
  redis?: ShareRedis | null,
): Promise<"ok" | "already_answered" | "not_found" | "not_allowed"> {
  const r = store(redis);
  const share = await r.get<Share>(key(id));
  if (!share) return "not_found";
  if (share.response) return "already_answered";
  if (!allowedVerdicts(share.card.scam.level).includes(verdict)) return "not_allowed";
  const response: ShareResponse = { verdict, at: new Date().toISOString(), ...(note?.trim() ? { note: note.trim() } : {}) };
  await r.set(key(id), { ...share, response }, { keepTtl: true });
  return "ok";
}
