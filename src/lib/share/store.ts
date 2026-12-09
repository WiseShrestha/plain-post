import type { Share, ShareResponse } from "./types";
import { getRedis } from "@/lib/server/redis";
import { memoryRedis, mockCard } from "@/lib/server/mock";
import { allowedVerdicts, type Verdict } from "./verdicts";

export const SHARE_TTL_SECONDS = 30 * 24 * 60 * 60;

export type { Share, ShareResponse } from "./types";

/** The two Redis calls the store needs; the real Upstash client satisfies it. */
export type ShareRedis = {
  get<T>(key: string): Promise<T | null>;
  /** With nx, resolves to null when the key already exists (Upstash behaviour). */
  set(key: string, value: unknown, opts?: { ex: number } | { nx: true; ex: number }): Promise<unknown>;
};

export class StorageUnavailableError extends Error {}

function store(redis?: ShareRedis | null): ShareRedis {
  const r = redis ?? (getRedis() as unknown as ShareRedis | null) ?? (mockCard() ? memoryRedis : null);
  if (!r) throw new StorageUnavailableError("Sharing needs Upstash Redis env vars");
  return r;
}

const key = (id: string) => `share:${id}`;
// The answer lives under its own key so that SET NX makes "first answer wins" atomic.
const responseKey = (id: string) => `share:${id}:response`;

export async function createShare(s: Omit<Share, "response">, redis?: ShareRedis | null): Promise<string> {
  const id = crypto.randomUUID();
  await store(redis).set(key(id), { ...s, response: null } satisfies Share, { ex: SHARE_TTL_SECONDS });
  return id;
}

export async function getShare(id: string, redis?: ShareRedis | null): Promise<Share | null> {
  const r = store(redis);
  const [share, response] = await Promise.all([r.get<Share>(key(id)), r.get<ShareResponse>(responseKey(id))]);
  if (!share) return null;
  return { ...share, response: response ?? share.response ?? null };
}

export async function respond(
  id: string,
  verdict: Verdict,
  note: string | undefined,
  redis?: ShareRedis | null,
): Promise<"ok" | "already_answered" | "not_found" | "not_allowed"> {
  const r = store(redis);
  const share = await getShare(id, r);
  if (!share) return "not_found";
  if (share.response) return "already_answered";
  if (!allowedVerdicts(share.card.scam.level).includes(verdict)) return "not_allowed";
  const response: ShareResponse = { verdict, at: new Date().toISOString(), ...(note?.trim() ? { note: note.trim() } : {}) };
  const written = await r.set(responseKey(id), response, { nx: true, ex: SHARE_TTL_SECONDS });
  return written === null ? "already_answered" : "ok";
}
