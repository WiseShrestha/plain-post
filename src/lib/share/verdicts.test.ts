import { allowedVerdicts } from "./verdicts";

it("normal letter offers go ahead or wait", () => expect(allowedVerdicts("no_signs")).toEqual(["go_ahead", "wait"]));
it("be careful offers scam, real or wait", () => expect(allowedVerdicts("be_careful")).toEqual(["scam", "real", "wait"]));
it("likely scam offers scam, real or wait", () => expect(allowedVerdicts("likely_scam")).toEqual(["scam", "real", "wait"]));
