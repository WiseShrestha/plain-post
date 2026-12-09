import { LetterCardSchema, ICON_KEYS } from "./schema";
import { billFixture, allFixtures } from "@/lib/card/fixtures";

it("accepts a full bill card", () => expect(LetterCardSchema.safeParse(billFixture).success).toBe(true));
it("accepts every fixture", () => allFixtures.forEach((f) => expect(LetterCardSchema.safeParse(f).success).toBe(true)));
it("rejects more than 3 actions", () =>
  expect(LetterCardSchema.safeParse({ ...billFixture, actions: Array(4).fill(billFixture.actions[0]) }).success).toBe(false));
it("rejects an icon outside ICON_KEYS", () =>
  expect(LetterCardSchema.safeParse({ ...billFixture, actions: [{ text: "x", icon: "rocket" }] }).success).toBe(false));
it("has exactly the 20 icon keys", () => expect(ICON_KEYS).toHaveLength(20));
