import { messageForStatus } from "./submitLetter";

it.each([
  [413, "Please try a different photo."],
  [429, "Too many letters right now. Try again in an hour."],
  [422, "I can't read this letter. Please show someone you trust."],
  [502, "I can't read this letter. Please show someone you trust."],
  [400, "Please try a different photo."],
])("status %i → %s", (status, msg) => expect(messageForStatus(status)).toBe(msg));

vi.mock("@/lib/image/resize", () => ({ resizeToJpeg: async () => ({ base64: "AAAA", mediaType: "image/jpeg" }) }));
import { submitLetter } from "./submitLetter";

it("sends the chosen language with the photo", async () => {
  localStorage.setItem("pp:lang", "hi");
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  await submitLetter(new Blob());
  expect(JSON.parse(fetchMock.mock.calls[0][1].body).lang).toBe("hi");
  vi.unstubAllGlobals();
  localStorage.clear();
});
