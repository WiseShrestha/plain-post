import { billFixture } from "@/lib/card/fixtures";

const readLetter = vi.fn();
const limit = vi.fn();
vi.mock("@/lib/ai/readLetter", () => ({ readLetter: (...a: unknown[]) => readLetter(...a) }));
vi.mock("@/lib/server/ratelimit", () => ({ checkReadLimit: (...a: unknown[]) => limit(...a) }));

import { POST } from "./route";

function req(body: unknown) {
  return new Request("http://x/api/read", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "1.2.3.4" },
    body: JSON.stringify(body),
  });
}
const small = { imageBase64: Buffer.from("hello").toString("base64"), mediaType: "image/jpeg" };

beforeEach(() => {
  readLetter.mockReset();
  limit.mockReset().mockResolvedValue(true);
});

it("413 when the image is over 1.5 MB", async () => {
  const big = Buffer.alloc(1.6 * 1024 * 1024).toString("base64");
  const res = await POST(req({ imageBase64: big, mediaType: "image/jpeg" }));
  expect(res.status).toBe(413);
  expect(await res.json()).toEqual({ error: "too_big" });
});

it("429 when rate limited", async () => {
  limit.mockResolvedValue(false);
  const res = await POST(req(small));
  expect(res.status).toBe(429);
  expect(await res.json()).toEqual({ error: "slow_down" });
});

it("422 when refused", async () => {
  readLetter.mockResolvedValue({ ok: false, reason: "refused" });
  const res = await POST(req(small));
  expect(res.status).toBe(422);
  expect(await res.json()).toEqual({ error: "refused" });
});

it("502 on error", async () => {
  readLetter.mockResolvedValue({ ok: false, reason: "error" });
  expect((await POST(req(small))).status).toBe(502);
});

it("400 on a bad body", async () => {
  expect((await POST(req({ nope: 1 }))).status).toBe(400);
});

it("200 with the card, passing today's date in India", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-01-08T18:40:00Z")); // 00:10 on Jan 9 in India (still Jan 8 in UTC)
  readLetter.mockResolvedValue({ ok: true, card: billFixture });
  const res = await POST(req(small));
  vi.useRealTimers();
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual(billFixture);
  expect(readLetter.mock.calls[0][1]).toBe("2027-01-09");
});

it("uses India's date, not Seoul's", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-01-08T16:00:00Z")); // 21:30 Jan 8 in India, 01:00 Jan 9 in Seoul
  readLetter.mockResolvedValue({ ok: true, card: billFixture });
  await POST(req(small));
  vi.useRealTimers();
  expect(readLetter.mock.calls[0][1]).toBe("2027-01-08");
  expect(limit).toHaveBeenCalledWith("1.2.3.4");
});

import { scamFixture } from "@/lib/card/fixtures";
it("offline demo mode returns the canned card without calling the AI", async () => {
  vi.stubEnv("PP_MOCK_CARD", "scam");
  const res = await POST(req(small));
  vi.unstubAllEnvs();
  expect(await res.json()).toEqual(scamFixture);
  expect(readLetter).not.toHaveBeenCalled();
});

it("passes the chosen language to readLetter (English by default)", async () => {
  readLetter.mockResolvedValue({ ok: true, card: billFixture });
  await POST(req({ ...small, lang: "hi" }));
  await POST(req(small));
  expect(readLetter.mock.calls[0][3]).toBe("hi");
  expect(readLetter.mock.calls[1][3]).toBe("en");
});

it("400 for an unknown language", async () => {
  expect((await POST(req({ ...small, lang: "fr" }))).status).toBe(400);
});
