import type { LetterCard } from "@/lib/card/schema";

export const billFixture: LetterCard = {
  readable: true,
  sender: { name: "Sahyadri Water Supply Board", plain: "your water company" },
  kind: "bill",
  summary: "This letter is a water bill.",
  actions: [{ text: "Pay ₹840 to Sahyadri Water.", icon: "pay" }],
  deadline: { date: "2027-03-03", time: null, plain: "Wednesday 3 March" },
  money: { amount: 840, currency: "INR", plain: "₹840" },
  contact: { phone: "020 5550 0100", plain: "Call Sahyadri Water" },
  unsure: [],
  scam: { level: "no_signs", reasons: [] },
};

export const scamFixture: LetterCard = {
  readable: true,
  sender: { name: "Electricity Billing Department", plain: "someone saying they are the electricity company" },
  kind: "bill",
  summary: "This letter says your electricity will be cut off tonight.",
  actions: [{ text: "Do not pay anything yet.", icon: "warning" }],
  deadline: { date: "2027-01-12", time: null, plain: "Tuesday 12 January" },
  money: { amount: 2500, currency: "INR", plain: "₹2,500" },
  contact: { phone: "00000 50199", plain: "Call the number in the letter" },
  unsure: [],
  scam: {
    level: "likely_scam",
    reasons: ["Real power companies do not ask you to pay a personal UPI ID.", "The letter says you must act today."],
  },
};

export const infoOnlyFixture: LetterCard = {
  readable: true,
  sender: { name: "Pune City Library", plain: "your library" },
  kind: "info_only",
  summary: "Your library is open later on Fridays now.",
  actions: [],
  deadline: null,
  money: null,
  contact: null,
  unsure: [],
  scam: { level: "no_signs", reasons: [] },
};

export const appointmentFixture: LetterCard = {
  readable: true,
  sender: { name: "Indrayani Hospital", plain: "your hospital" },
  kind: "appointment",
  summary: "You have a hospital appointment.",
  actions: [
    { text: "Go to Indrayani Hospital.", icon: "hospital" },
    { text: "Bring your Aadhaar card and old reports.", icon: "bring" },
  ],
  deadline: { date: "2027-03-06", time: "10:30", plain: "Saturday 6 March at 10:30am" },
  money: null,
  contact: { phone: "020 5550 0123", plain: "Call the hospital" },
  unsure: ["I could not read the room number."],
  scam: { level: "no_signs", reasons: [] },
};

export const unreadableFixture: LetterCard = {
  readable: false,
  sender: { name: "", plain: "" },
  kind: "other",
  summary: "",
  actions: [],
  deadline: null,
  money: null,
  contact: null,
  unsure: [],
  scam: { level: "no_signs", reasons: [] },
};

/** Hindi versions for demo mode (what the model returns when Hindi is chosen). */
export const hiBillFixture: LetterCard = {
  ...billFixture,
  lang: "hi",
  sender: { name: "Sahyadri Water Supply Board", plain: "आपकी पानी कंपनी" },
  summary: "यह पानी का बिल है।",
  actions: [{ text: "सह्याद्री वॉटर को ₹840 भरिए।", icon: "pay" }],
  deadline: { date: "2027-03-03", time: null, plain: "बुधवार 3 मार्च" },
  contact: { phone: "020 5550 0100", plain: "सह्याद्री वॉटर को फ़ोन कीजिए।" },
};

export const hiScamFixture: LetterCard = {
  ...scamFixture,
  lang: "hi",
  sender: { name: "Electricity Billing Department", plain: "ख़ुद को बिजली कंपनी बताने वाले किसी व्यक्ति" },
  summary: "यह चिट्ठी कहती है कि आज रात आपकी बिजली काट दी जाएगी।",
  actions: [{ text: "कुछ भी करने से पहले किसी भरोसेमंद व्यक्ति को दिखाइए।", icon: "warning" }],
  deadline: { date: "2027-01-12", time: null, plain: "मंगलवार 12 जनवरी" },
  contact: { phone: "00000 50199", plain: "चिट्ठी में दिए नंबर पर फ़ोन कीजिए।" },
  scam: {
    level: "likely_scam",
    reasons: [
      "असली बिजली कंपनी किसी के निजी UPI ID पर पैसे नहीं माँगती।",
      "चिट्ठी आपका OTP और आधार नंबर माँगती है।",
      "चिट्ठी कहती है कि आज ही कुछ करना है।",
    ],
  },
};

export const allFixtures = [billFixture, scamFixture, infoOnlyFixture, appointmentFixture, unreadableFixture];
