import { allowedVerdicts } from "./verdicts";

it("normal letter offers go ahead or wait", () => expect(allowedVerdicts("no_signs")).toEqual(["go_ahead", "wait"]));
it("be careful offers scam, real or wait", () => expect(allowedVerdicts("be_careful")).toEqual(["scam", "real", "wait"]));
it("likely scam offers scam, real or wait", () => expect(allowedVerdicts("likely_scam")).toEqual(["scam", "real", "wait"]));

import { verdictMessage, bannerFor } from "./verdicts";

it("verdict messages match the spec", () => {
  expect(verdictMessage("scam", "Sam")).toEqual({ tone: "red", text: "Sam says: this is a scam. Don't pay. Throw it away." });
  expect(verdictMessage("real", "Sam")).toEqual({ tone: "green", text: "Sam says: this letter is real. You can do it." });
  expect(verdictMessage("go_ahead", "Sam")).toEqual({ tone: "green", text: "Sam says: this card is right. You can do it." });
  expect(verdictMessage("wait", "Sam")).toEqual({ tone: "yellow", text: "Sam wants to talk before you do anything." });
});

it("waiting keeps the AI banner and adds a waiting note", () =>
  expect(bannerFor("waiting", "Sam")).toEqual({ banner: undefined, notes: ["Waiting for Sam…"], hideCall: false }));
it("no share yet → nothing", () => expect(bannerFor(null, "Sam")).toEqual({ banner: undefined, notes: [], hideCall: false }));
it("scam verdict replaces the banner, hides calling, keeps the note word for word", () =>
  expect(bannerFor({ verdict: "scam", note: "Bin it, love" }, "Sam")).toEqual({
    banner: { tone: "red", icon: "warning", text: "Sam says: this is a scam. Don't pay. Throw it away." },
    notes: ["Sam's note: “Bin it, love”"],
    hideCall: true,
  }));

it("flagged letter hides calling until the supporter says it is real", () => {
  expect(bannerFor(null, "Sam", "likely_scam").hideCall).toBe(true);
  expect(bannerFor("waiting", "Sam", "be_careful").hideCall).toBe(true);
  expect(bannerFor({ verdict: "wait" }, "Sam", "likely_scam").hideCall).toBe(true);
  expect(bannerFor({ verdict: "real" }, "Sam", "likely_scam").hideCall).toBe(false);
  expect(bannerFor(null, "Sam", "no_signs").hideCall).toBe(false);
});
