import { readLetter } from "./readLetter";
import { billFixture } from "@/lib/card/fixtures";
import type Anthropic from "@anthropic-ai/sdk";

const image = { base64: "AAAA", mediaType: "image/jpeg" as const };

function fakeClient(impl: (...a: unknown[]) => unknown) {
  const parse = vi.fn(impl);
  return { client: { beta: { messages: { parse } } } as unknown as Anthropic, parse };
}

it("returns the parsed card", async () => {
  const { client } = fakeClient(async () => ({ stop_reason: "end_turn", parsed_output: billFixture }));
  expect(await readLetter(image, "2027-01-09", client)).toEqual({ ok: true, card: { ...billFixture, lang: "en" } });
});

it("maps a refusal", async () => {
  const { client } = fakeClient(async () => ({ stop_reason: "refusal", parsed_output: null }));
  expect(await readLetter(image, "2027-01-09", client)).toEqual({ ok: false, reason: "refused" });
});

it("maps an unparsable reply to invalid", async () => {
  const { client } = fakeClient(async () => ({ stop_reason: "end_turn", parsed_output: null }));
  expect(await readLetter(image, "2027-01-09", client)).toEqual({ ok: false, reason: "invalid" });
});

it("sends model, effort, fallbacks and today's date", async () => {
  const { client, parse } = fakeClient(async () => ({ stop_reason: "end_turn", parsed_output: billFixture }));
  await readLetter(image, "2027-01-09", client);
  const args = parse.mock.calls[0][0] as Record<string, any>;
  expect(args.model).toBe("claude-opus-5-5");
  expect(args.output_config.effort).toBe("low");
  expect(args.fallbacks).toBe("default");
  expect(args.betas).toContain("server-side-fallback-2026-07-01");
  const text = args.messages[0].content.find((b: any) => b.type === "text").text;
  expect(text).toContain("2027-01-09");
});

it("puts the image block before the text block", async () => {
  const { client, parse } = fakeClient(async () => ({ stop_reason: "end_turn", parsed_output: billFixture }));
  await readLetter(image, "2027-01-09", client);
  const content = (parse.mock.calls[0][0] as any).messages[0].content;
  expect(content[0].type).toBe("image");
  expect(content[1].type).toBe("text");
});

it("maps a thrown SDK error", async () => {
  const { client } = fakeClient(async () => { throw new Error("boom"); });
  expect(await readLetter(image, "2027-01-09", client)).toEqual({ ok: false, reason: "error" });
});

import { buildSystemPrompt } from "./prompt";
it("prompt forbids pay/call actions on flagged letters", () =>
  expect(buildSystemPrompt()).toContain("If scam.level is not \"no_signs\", actions must not tell the reader to pay, call, or give any details."));

it("never passes 'safe' or a wrong weekday through from the model", async () => {
  const drifted = { ...billFixture, summary: "This is a water bill. It is safe.", deadline: { date: "2027-03-03", time: null, plain: "Tuesday 3 March" } };
  const { client } = fakeClient(async () => ({ stop_reason: "end_turn", parsed_output: drifted }));
  const result = await readLetter(image, "2027-01-09", client);
  expect(result.ok && result.card.summary).toBe("This is a water bill.");
  expect(result.ok && result.card.deadline!.plain).toBe("Wednesday 3 March");
});

it("the prompt knows Indian letters and Indian scam signs", () => {
  const p = buildSystemPrompt();
  for (const s of ["India", "₹", "KYC", "UPI", "Aadhaar", "OTP", "disconnect"]) expect(p).toContain(s);
});

it("a Hindi read asks for Hindi and marks the card hi", async () => {
  const { client, parse } = fakeClient(async () => ({ stop_reason: "end_turn", parsed_output: billFixture }));
  const result = await readLetter(image, "2027-01-09", client, "hi");
  const text = (parse.mock.calls[0][0] as any).messages[0].content.find((b: any) => b.type === "text").text;
  expect(text).toMatch(/Hindi/);
  expect(result.ok && result.card.lang).toBe("hi");
});
