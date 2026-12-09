import { fetchShareStatus } from "./shareStatus";

afterEach(() => vi.unstubAllGlobals());
const reply = (status: number, body: unknown) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));

it("no response yet → waiting", async () => {
  reply(200, { response: null });
  expect(await fetchShareStatus("abc")).toBe("waiting");
});
it("a verdict → the verdict and note", async () => {
  reply(200, { response: { verdict: "scam", note: "Bin it", at: "x" } });
  expect(await fetchShareStatus("abc")).toEqual({ verdict: "scam", note: "Bin it" });
});
it("expired → gone", async () => {
  reply(404, {});
  expect(await fetchShareStatus("abc")).toBe("gone");
});
it("network trouble → unknown (keep polling)", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  expect(await fetchShareStatus("abc")).toBe("unknown");
});
it("polls the status-only endpoint, not the full share", async () => {
  reply(200, { response: null });
  await fetchShareStatus("abc");
  expect(vi.mocked(fetch).mock.calls[0][0]).toBe("/api/share/abc?status=1");
});
