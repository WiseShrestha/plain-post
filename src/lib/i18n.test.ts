import { cardRows } from "@/lib/card/sentences";
import { bannerFor } from "@/lib/share/verdicts";
import { normalizeCard } from "@/lib/card/normalize";
import { billFixture, scamFixture } from "@/lib/card/fixtures";
import { buildUserText } from "@/lib/ai/prompt";
import type { LetterCard } from "@/lib/card/schema";

const hiBill: LetterCard = {
  ...billFixture,
  lang: "hi",
  sender: { name: "Sahyadri Water Supply Board", plain: "आपकी पानी कंपनी" },
  summary: "यह पानी का बिल है",
  actions: [{ text: "सह्याद्री वॉटर को ₹840 भरिए", icon: "pay" }],
  deadline: { date: "2027-03-03", time: null, plain: "बुधवार 3 मार्च" },
  contact: { phone: "020 5550 0100", plain: "सह्याद्री वॉटर को फ़ोन कीजिए" },
};

it("a Hindi card's fixed sentences are in Hindi, ending with ।", () => {
  const t = cardRows(hiBill).map((r) => r.text);
  expect(t).toEqual([
    "यह चिट्ठी आपकी पानी कंपनी से आई है।",
    "यह पानी का बिल है।",
    "सह्याद्री वॉटर को ₹840 भरिए।",
    "बुधवार 3 मार्च तक पैसे भरिए।",
    "रकम ₹840 है।",
    "कोई सवाल? सह्याद्री वॉटर को फ़ोन कीजिए।",
  ]);
});

it("a Hindi scam card gets the Hindi banner and hides the number in words", () => {
  const t = cardRows({ ...scamFixture, lang: "hi" }).map((r) => r.text);
  expect(t[0]).toBe("यह धोखा हो सकता है। अभी पैसे मत दीजिए।");
  expect(t).toContain("चिट्ठी में एक फ़ोन नंबर है। पहले किसी भरोसेमंद व्यक्ति से पूछिए।");
});

it("cards without lang stay English", () => {
  expect(cardRows(billFixture)[0].text).toBe("This letter is from your water company.");
});

it("the supporter's verdict and notes speak the card's language", () => {
  const b = bannerFor({ verdict: "scam", note: "फेंक दो" }, "राहुल", "likely_scam", "hi");
  expect(b.banner!.text).toBe("राहुल कहते हैं: यह धोखा है। पैसे मत दीजिए। इसे फेंक दीजिए।");
  expect(b.notes).toEqual(["राहुल का संदेश: “फेंक दो”"]);
  expect(bannerFor("waiting", "राहुल", "no_signs", "hi").notes).toEqual(["राहुल के जवाब का इंतज़ार है…"]);
});

it("normalize drops Hindi 'safe' (सुरक्षित) but keeps 'unsafe' (असुरक्षित)", () => {
  const out = normalizeCard({ ...hiBill, summary: "यह पानी का बिल है। यह सुरक्षित है।", unsure: ["यह असुरक्षित हो सकता है।"] });
  expect(out.summary).toBe("यह पानी का बिल है।");
  expect(out.unsure).toEqual(["यह असुरक्षित हो सकता है।"]);
});

it("normalize fixes a wrong Hindi weekday", () => {
  const out = normalizeCard({ ...hiBill, deadline: { date: "2027-03-03", time: null, plain: "मंगलवार 3 मार्च" } });
  expect(out.deadline!.plain).toBe("बुधवार 3 मार्च");
});

it("normalize's fallbacks are in Hindi for a Hindi card", () => {
  const out = normalizeCard({ ...hiBill, summary: "यह सुरक्षित है।", deadline: { date: "2027-02-30", time: null, plain: "x" } });
  expect(out.summary).toBe("यह चिट्ठी किसी भरोसेमंद व्यक्ति के साथ पढ़िए।");
  expect(out.unsure).toContain("तारीख़ साफ़ नहीं पढ़ी जा सकी। चिट्ठी पर किसी के साथ देखिए।");
});

it("the user text asks for Hindi when lang is hi", () => {
  expect(buildUserText("2027-01-09", "hi")).toMatch(/Hindi/);
  expect(buildUserText("2027-01-09", "en")).not.toMatch(/Hindi/);
});
