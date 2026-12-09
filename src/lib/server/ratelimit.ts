import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "./redis";

export type LimitKind = "read" | "share";

// Letter reads cost money (one model call each); shares store a photo for 30 days.
const PER_HOUR: Record<LimitKind, number> = { read: 10, share: 20 };

const limiters = new Map<LimitKind, Ratelimit | null>();

const isProduction = () => process.env.VERCEL_ENV === "production";

/**
 * Per-IP hourly limits. Without Redis, local dev allows everything,
 * but production refuses everything rather than run unlimited.
 */
export async function checkLimit(kind: LimitKind, ip: string): Promise<boolean> {
  if (!limiters.has(kind)) {
    const redis = getRedis();
    limiters.set(
      kind,
      redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(PER_HOUR[kind], "1 h"), prefix: `pp:${kind}` }) : null,
    );
  }
  const limiter = limiters.get(kind);
  if (!limiter) {
    if (isProduction()) console.error(`Rate limit (${kind}) needs Upstash Redis in production; refusing.`);
    return !isProduction();
  }
  const { success } = await limiter.limit(ip);
  return success;
}

export const checkReadLimit = (ip: string) => checkLimit("read", ip);
