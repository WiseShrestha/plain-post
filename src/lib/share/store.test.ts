import { createShare, getShare, respond, type ShareRedis } from "./store";
import { billFixture, scamFixture } from "@/lib/card/fixtures";

function fakeRedis() {
  const data = new Map<string, unknown>();
  const sets: { key: string; opts: unknown }[] = [];
  const redis: ShareRedis = {
    get: async <T,>(k: string) => (data.get(k) ?? null) as T | null,
    set: async (k: string, v: unknown, opts?: unknown) => {
      data.set(k, structuredClone(v));
      sets.push({ key: k, opts });
      return "OK";
    },
  };
  return { redis, sets };
}
const base = { imageBase64: "AAAA", supporterName: "Sam", personName: "Alex" };

it("createShare stores under share:<uuid> with a 30-day TTL", async () => {
  const { redis, sets } = fakeRedis();
  const id = await createShare({ card: billFixture, ...base }, redis);
  expect(id).toMatch(/^[0-9a-f-]{36}$/);
  expect(sets[0]).toEqual({ key: `share:${id}`, opts: { ex: 2592000 } });
  expect((await getShare(id, redis))!.response).toBeNull();
});

it("respond twice → second is already_answered and the first stands", async () => {
  const { redis } = fakeRedis();
  const id = await createShare({ card: scamFixture, ...base }, redis);
  expect(await respond(id, "scam", "Bin it", redis)).toBe("ok");
  expect(await respond(id, "real", undefined, redis)).toBe("already_answered");
  const s = await getShare(id, redis);
  expect(s!.response).toMatchObject({ verdict: "scam", note: "Bin it" });
});

it("respond keeps the TTL", async () => {
  const { redis, sets } = fakeRedis();
  const id = await createShare({ card: billFixture, ...base }, redis);
  await respond(id, "go_ahead", undefined, redis);
  expect(sets[1].opts).toEqual({ keepTtl: true });
});

it("scam verdict on a no_signs letter → not_allowed", async () => {
  const { redis } = fakeRedis();
  const id = await createShare({ card: billFixture, ...base }, redis);
  expect(await respond(id, "scam", undefined, redis)).toBe("not_allowed");
});

it("unknown id → not_found / getShare null", async () => {
  const { redis } = fakeRedis();
  expect(await getShare("nope", redis)).toBeNull();
  expect(await respond("nope", "wait", undefined, redis)).toBe("not_found");
});
