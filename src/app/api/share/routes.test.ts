import { billFixture } from "@/lib/card/fixtures";

const createShare = vi.fn();
const getShare = vi.fn();
const respond = vi.fn();
vi.mock("@/lib/share/store", async (orig) => ({
  ...(await orig<typeof import("@/lib/share/store")>()),
  createShare: (...a: unknown[]) => createShare(...a),
  getShare: (...a: unknown[]) => getShare(...a),
  respond: (...a: unknown[]) => respond(...a),
}));

const limit = vi.fn();
vi.mock("@/lib/server/ratelimit", () => ({ checkLimit: (...a: unknown[]) => limit(...a) }));

import { POST as create } from "./route";
import { GET as read } from "./[id]/route";
import { POST as answer } from "./[id]/respond/route";

const json = (body: unknown) =>
  new Request("http://x", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  [createShare, getShare, respond].forEach((f) => f.mockReset());
  limit.mockReset().mockResolvedValue(true);
});
it("POST /api/share 429 when rate limited", async () => {
  limit.mockResolvedValue(false);
  const res = await create(json({ card: billFixture, imageBase64: "AAAA", supporterName: "Sam", personName: "Alex" }));
  expect(res.status).toBe(429);
  expect(createShare).not.toHaveBeenCalled();
  expect(limit).toHaveBeenCalledWith("share", expect.any(String));
});

it("POST /api/share returns the id", async () => {
  createShare.mockResolvedValue("abc");
  const res = await create(json({ card: billFixture, imageBase64: "AAAA", supporterName: "Sam", personName: "Alex" }));
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ id: "abc" });
});
it("POST /api/share rejects a bad card", async () => {
  const res = await create(json({ card: { nope: 1 }, imageBase64: "AAAA", supporterName: "Sam", personName: "Alex" }));
  expect(res.status).toBe(400);
});
it("POST /api/share rejects an image over 1.5 MB", async () => {
  const big = Buffer.alloc(1.6 * 1024 * 1024).toString("base64");
  const res = await create(json({ card: billFixture, imageBase64: big, supporterName: "Sam", personName: "Alex" }));
  expect(res.status).toBe(413);
});
it("GET /api/share/[id] 404 when missing", async () => {
  getShare.mockResolvedValue(null);
  expect((await read(new Request("http://x"), ctx("x"))).status).toBe(404);
});
it("GET /api/share/[id] returns the share", async () => {
  getShare.mockResolvedValue({ card: billFixture, response: null });
  const res = await read(new Request("http://x"), ctx("x"));
  expect(res.status).toBe(200);
  expect((await res.json()).card).toEqual(billFixture);
});
it("GET /api/share/[id]?status=1 returns only the answer, not the photo or card", async () => {
  getShare.mockResolvedValue({ card: billFixture, imageBase64: "AAAA", response: { verdict: "go_ahead", at: "t" } });
  const res = await read(new Request("http://x/api/share/x?status=1"), ctx("x"));
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ response: { verdict: "go_ahead", at: "t" } });
});
it.each([
  ["ok", 200],
  ["not_found", 404],
  ["already_answered", 409],
  ["not_allowed", 400],
])("respond %s → %i", async (result, status) => {
  respond.mockResolvedValue(result);
  const res = await answer(json({ verdict: "wait" }), ctx("x"));
  expect(res.status).toBe(status);
});
it("respond rejects an unknown verdict", async () => {
  expect((await answer(json({ verdict: "maybe" }), ctx("x"))).status).toBe(400);
});
it("POST /api/share stores a normalised card (no 'safe' from a tampered client)", async () => {
  createShare.mockResolvedValue("abc");
  const card = { ...billFixture, summary: "A bill. This is safe." };
  await create(json({ card, imageBase64: "AAAA", supporterName: "Sam", personName: "Alex" }));
  expect(createShare.mock.calls[0][0].card.summary).toBe("A bill.");
});
