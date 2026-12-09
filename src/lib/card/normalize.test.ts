import { normalizeCard, DATE_UNSURE } from "./normalize";
import { billFixture, scamFixture, appointmentFixture } from "./fixtures";
import type { LetterCard } from "./schema";

const with_ = (over: Partial<LetterCard>, base: LetterCard = billFixture): LetterCard => ({ ...structuredClone(base), ...over });

describe("never says safe", () => {
  it("drops sentences with 'safe' from every visible text", () => {
    const card = with_(
      {
        summary: "This is a water bill. It is safe to pay.",
        unsure: ["This letter looks safe."],
        scam: { level: "be_careful", reasons: ["It asks you to pay fast. But it seems safe."] },
        actions: [
          { text: "It is safe, pay ₹840.", icon: "pay" },
          { text: "Keep this letter.", icon: "letter" },
        ],
      },
      scamFixture,
    );
    const out = normalizeCard(card);
    const all = JSON.stringify(out);
    expect(all).not.toMatch(/\bsafe/i);
    expect(out.summary).toBe("This is a water bill.");
    expect(out.unsure).toEqual([]);
    expect(out.scam.reasons).toEqual(["It asks you to pay fast."]);
    expect(out.actions).toEqual([{ text: "Keep this letter.", icon: "letter" }]);
  });

  it("an empty summary gets a fallback that vouches for nothing", () => {
    const out = normalizeCard(with_({ summary: "This letter is safe." }));
    expect(out.summary).toBe("Ask someone you trust to read this letter with you.");
  });

  it("leaves words like 'unsafe' and 'safety' alone", () => {
    const out = normalizeCard(with_({ summary: "Do not pay. It may be unsafe." }));
    expect(out.summary).toBe("Do not pay. It may be unsafe.");
  });
});

describe("dates", () => {
  it("rewrites a wrong weekday from the ISO date", () => {
    const out = normalizeCard(with_({ deadline: { date: "2027-03-03", time: null, plain: "Tuesday 3 March" } }));
    expect(out.deadline!.plain).toBe("Wednesday 3 March");
  });

  it("an invalid ISO date drops the deadline and adds an unsure line", () => {
    const out = normalizeCard(with_({ deadline: { date: "2027-02-30", time: null, plain: "Tuesday 30 February" } }));
    expect(out.deadline).toBeNull();
    expect(out.unsure).toContain(DATE_UNSURE);
  });

  it("a non-ISO date drops the deadline", () => {
    expect(normalizeCard(with_({ deadline: { date: "next Friday", time: null, plain: "next Friday" } })).deadline).toBeNull();
  });

  it("a time that isn't HH:MM is dropped, the date kept", () => {
    const base = appointmentFixture;
    const out = normalizeCard(with_({ deadline: { ...base.deadline!, time: "2.30pm" } }, base));
    expect(out.deadline!.time).toBeNull();
    expect(out.deadline!.date).toBe(base.deadline!.date);
  });

  it("valid cards pass through unchanged", () => {
    const fixed = with_({ deadline: { date: "2027-03-03", time: "09:30", plain: "Wednesday 3 March at 9:30" } });
    expect(normalizeCard(fixed)).toEqual(fixed);
  });
});
