import { cardRows } from "./sentences";
import { billFixture, scamFixture, infoOnlyFixture, appointmentFixture } from "@/lib/card/fixtures";

const texts = (c: Parameters<typeof cardRows>[0]) => cardRows(c).map((r) => r.text);

it("bill: sender, summary, action, deadline, money, contact in order", () =>
  expect(texts(billFixture)).toEqual([
    "This letter is from your water company.",
    "This letter is a water bill.",
    "Pay ₹840 to Sahyadri Water.",
    "Pay by Wednesday 3 March.",
    "The amount is ₹840.",
    "Questions? Call Sahyadri Water.",
  ]));
it("scam: banner sentence and reasons come first", () => {
  const t = texts(scamFixture);
  expect(t[0]).toBe("This might be a scam. Do not pay yet.");
  expect(t.slice(1, 3)).toEqual(scamFixture.scam.reasons);
});
it("info only: nothing-to-do line", () => expect(texts(infoOnlyFixture)).toContain("You don't need to do anything."));
it("appointment: deadline phrased as an appointment", () =>
  expect(texts(appointmentFixture)).toContain("Your appointment is on Saturday 6 March at 10:30am."));
it("unsure items end with ask someone", () =>
  expect(texts(appointmentFixture)).toContain("I could not read the room number. Ask someone about this part."));
it("be_careful banner text", () =>
  expect(texts({ ...billFixture, scam: { level: "be_careful", reasons: [] } })[0]).toBe(
    "Be careful. Check this letter with someone.",
  ));

describe("flagged letters never prompt paying or calling", () => {
  const flagged = [scamFixture, { ...billFixture, scam: { level: "be_careful" as const, reasons: [] } }];
  it.each(flagged.map((c) => [c.scam.level, c]))("%s: no 'pay by' or 'call' row", (_l, card) => {
    for (const r of cardRows(card)) expect(r.text).not.toMatch(/\bpay by\b|\bcall\b/i);
  });
  it("deadline is phrased neutrally and the phone row says ask first", () => {
    const t = cardRows(scamFixture).map((r) => r.text);
    expect(t).toContain("The letter says to act by Tuesday 12 January.");
    expect(t).toContain("The letter gives a phone number. Ask someone you trust first.");
  });
  it("once the supporter says it is real, normal wording returns", () => {
    const t = cardRows(scamFixture, undefined, { cleared: true }).map((r) => r.text);
    expect(t).toContain("Pay by Tuesday 12 January.");
  });
});
