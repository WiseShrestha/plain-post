import { mockCard } from "./mock";
import { billFixture } from "@/lib/card/fixtures";

afterEach(() => vi.unstubAllEnvs());

it("returns the canned card in demo mode", () => {
  vi.stubEnv("PP_MOCK_CARD", "bill");
  expect(mockCard()).toEqual(billFixture);
});

it("is ignored in production, with a warning", () => {
  vi.stubEnv("PP_MOCK_CARD", "bill");
  vi.stubEnv("VERCEL_ENV", "production");
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  expect(mockCard()).toBeNull();
  expect(warn).toHaveBeenCalled();
});

it("returns the Hindi card when Hindi is chosen", () => {
  vi.stubEnv("PP_MOCK_CARD", "scam");
  const card = mockCard("hi")!;
  expect(card.lang).toBe("hi");
  expect(card.summary).toMatch(/[ऀ-ॿ]/);
});
