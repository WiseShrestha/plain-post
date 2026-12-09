import type { LetterCard } from "@/lib/card/schema";

export const billFixture: LetterCard = {
  readable: true,
  sender: { name: "Riverside Water", plain: "your water company" },
  kind: "bill",
  summary: "This letter is a water bill.",
  actions: [{ text: "Pay $40 to Riverside Water.", icon: "pay" }],
  deadline: { date: "2027-03-03", time: null, plain: "Wednesday 3 March" },
  money: { amount: 40, currency: "USD", plain: "$40" },
  contact: { phone: "1-800-555-0100", plain: "Call Riverside Water" },
  unsure: [],
  scam: { level: "no_signs", reasons: [] },
};

export const scamFixture: LetterCard = {
  readable: true,
  sender: { name: "Federal Tax Refund Office", plain: "someone saying they are the tax office" },
  kind: "tax",
  summary: "This letter says you can get a tax refund.",
  actions: [{ text: "Do not pay anything yet.", icon: "warning" }],
  deadline: { date: "2027-01-12", time: null, plain: "Tuesday 12 January" },
  money: { amount: 200, currency: "USD", plain: "$200" },
  contact: { phone: "1-800-555-0199", plain: "Call the number in the letter" },
  unsure: [],
  scam: {
    level: "likely_scam",
    reasons: ["Real tax offices do not ask for gift cards.", "The letter says you must act today."],
  },
};

export const infoOnlyFixture: LetterCard = {
  readable: true,
  sender: { name: "Northfield County Library", plain: "your library" },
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
  sender: { name: "Northfield Clinic", plain: "your doctor's clinic" },
  kind: "appointment",
  summary: "You have a doctor's appointment.",
  actions: [
    { text: "Go to Northfield Clinic.", icon: "doctor" },
    { text: "Bring your list of medicines.", icon: "bring" },
  ],
  deadline: { date: "2027-03-06", time: "10:30", plain: "Saturday 6 March at 10:30am" },
  money: null,
  contact: { phone: "1-800-555-0123", plain: "Call the clinic" },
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

export const allFixtures = [billFixture, scamFixture, infoOnlyFixture, appointmentFixture, unreadableFixture];
