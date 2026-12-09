import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "./redis";

let limiter: Ratelimit | null | undefined;

/** 10 letter reads per IP per hour. Without Redis (local dev) every request is allowed. */
export async function checkReadLimit(ip: string): Promise<boolean> {
  if (limiter === undefined) {
    const redis = getRedis();
    limiter = redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, "1 h"), prefix: "pp:read" }) : null;
  }
  if (!limiter) return true;
  const { success } = await limiter.limit(ip);
  return success;
}
