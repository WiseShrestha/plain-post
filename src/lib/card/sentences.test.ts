import { cardRows } from "./sentences";
import { billFixture, scamFixture, infoOnlyFixture, appointmentFixture } from "@/lib/card/fixtures";

const texts = (c: Parameters<typeof cardRows>[0]) => cardRows(c).map((r) => r.text);

it("bill: sender, summary, action, deadline, money, contact in order", () =>
  expect(texts(billFixture)).toEqual([
    "This letter is from your water company.",
    "This letter is a water bill.",
    "Pay $40 to Riverside Water.",
    "Pay by Tuesday 3 March.",
    "The amount is $40.",
    "Questions? Call Riverside Water.",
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
