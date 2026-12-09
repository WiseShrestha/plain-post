import { shareLetter, loadNames, saveNames } from "./share";
import { billFixture } from "@/lib/card/fixtures";

const current = { card: billFixture, imageBase64: "AAAA" };
afterEach(() => { vi.unstubAllGlobals(); localStorage.clear(); });

it("names round-trip through localStorage", () => {
  expect(loadNames()).toBeNull();
  saveNames({ supporter: "Sam", me: "Alex" });
  expect(loadNames()).toEqual({ supporter: "Sam", me: "Alex" });
});

it("posts the share and opens the share sheet", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "abc" }), { status: 200 }));
  const share = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("navigator", { share });
  const result = await shareLetter(current, { supporter: "Sam", me: "Alex" }, "https://pp.test");
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
    card: billFixture, imageBase64: "AAAA", supporterName: "Sam", personName: "Alex",
  });
  expect(share).toHaveBeenCalledWith({ title: "Can you check my letter?", text: "Can you check my letter?", url: "https://pp.test/s/abc" });
  expect(result).toEqual({ ok: true, id: "abc", url: "https://pp.test/s/abc", shared: true });
});

it("without a share sheet, returns the link to copy", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "abc" }), { status: 200 })));
  vi.stubGlobal("navigator", {});
  expect(await shareLetter(current, { supporter: "Sam", me: "Alex" }, "https://pp.test")).toEqual({
    ok: true, id: "abc", url: "https://pp.test/s/abc", shared: false,
  });
});

it("reuses an existing share id instead of creating a new one", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("navigator", {});
  const r = await shareLetter({ ...current, shareId: "old" }, { supporter: "Sam", me: "Alex" }, "https://pp.test");
  expect(fetchMock).not.toHaveBeenCalled();
  expect(r).toMatchObject({ ok: true, id: "old" });
});

it("a failed post is reported", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 503 })));
  expect(await shareLetter(current, { supporter: "Sam", me: "Alex" }, "https://pp.test")).toEqual({ ok: false });
});
