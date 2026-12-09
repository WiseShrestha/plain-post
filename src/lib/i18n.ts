/** The languages a card can be written in. The rest of the app is in English for now. */
export const LANGS = ["en", "hi"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_LABEL: Record<Lang, string> = { en: "English", hi: "हिंदी" };
/** BCP 47 tag for speech and the html lang attribute. */
export const SPEECH_LANG: Record<Lang, string> = { en: "en-IN", hi: "hi-IN" };

export const LANG_KEY = "pp:lang";

export function isLang(x: unknown): x is Lang {
  return typeof x === "string" && (LANGS as readonly string[]).includes(x);
}

/** Every fixed sentence on the card, in each language. Easy Read: short, plain, one idea each. */
export const STRINGS = {
  en: {
    stop: ".",
    scamBanner: {
      likely_scam: "This might be a scam. Do not pay yet.",
      be_careful: "Be careful. Check this letter with someone.",
    },
    nothingToDo: "You don't need to do anything.",
    unreadable: "I can't read this photo. Try again in better light.",
    noSigns: "No warning signs found.",
    sender: (who: string) => `This letter is from ${who}.`,
    flaggedDeadline: (when: string) => `The letter says to act by ${when}.`,
    appointment: (when: string) => `Your appointment is on ${when}.`,
    payBy: (when: string) => `Pay by ${when}.`,
    doBy: (when: string) => `Do it by ${when}.`,
    amount: (money: string) => `The amount is ${money}.`,
    flaggedContact: "The letter gives a phone number. Ask someone you trust first.",
    questions: (contact: string) => `Questions? ${contact}`,
    unsureSuffix: "Ask someone about this part.",
    summaryFallback: "Ask someone you trust to read this letter with you.",
    dateUnsure: "I could not read the date clearly. Check it on the letter with someone.",
    verdict: {
      scam: (n: string) => `${n} says: this is a scam. Don't pay. Throw it away.`,
      real: (n: string) => `${n} says: this letter is real. You can do it.`,
      go_ahead: (n: string) => `${n} says: this card is right. You can do it.`,
      wait: (n: string) => `${n} wants to talk before you do anything.`,
    },
    waiting: (n: string) => `Waiting for ${n}…`,
    note: (n: string, note: string) => `${n}'s note: “${note}”`,
    show: (n?: string) => (n ? `Show ${n}` : "Show someone you trust"),
    calendar: "Add to my calendar",
    did: "I did this",
    call: (phone: string) => `Call ${phone}`,
    readIt: "Read it",
    stopReading: "Stop",
  },
  hi: {
    stop: "।",
    scamBanner: {
      likely_scam: "यह धोखा हो सकता है। अभी पैसे मत दीजिए।",
      be_careful: "सावधान रहिए। यह चिट्ठी किसी के साथ जाँचिए।",
    },
    nothingToDo: "आपको कुछ नहीं करना है।",
    unreadable: "यह फ़ोटो पढ़ी नहीं जा सकी। अच्छी रोशनी में फिर से कोशिश कीजिए।",
    noSigns: "धोखे के कोई संकेत नहीं मिले।",
    sender: (who: string) => `यह चिट्ठी ${who} से आई है।`,
    flaggedDeadline: (when: string) => `चिट्ठी कहती है कि ${when} तक कुछ करना है।`,
    appointment: (when: string) => `आपकी अपॉइंटमेंट ${when} को है।`,
    payBy: (when: string) => `${when} तक पैसे भरिए।`,
    doBy: (when: string) => `${when} तक यह कीजिए।`,
    amount: (money: string) => `रकम ${money} है।`,
    flaggedContact: "चिट्ठी में एक फ़ोन नंबर है। पहले किसी भरोसेमंद व्यक्ति से पूछिए।",
    questions: (contact: string) => `कोई सवाल? ${contact}`,
    unsureSuffix: "इस हिस्से के बारे में किसी से पूछिए।",
    summaryFallback: "यह चिट्ठी किसी भरोसेमंद व्यक्ति के साथ पढ़िए।",
    dateUnsure: "तारीख़ साफ़ नहीं पढ़ी जा सकी। चिट्ठी पर किसी के साथ देखिए।",
    verdict: {
      scam: (n: string) => `${n} कहते हैं: यह धोखा है। पैसे मत दीजिए। इसे फेंक दीजिए।`,
      real: (n: string) => `${n} कहते हैं: यह चिट्ठी असली है। आप यह कर सकते हैं।`,
      go_ahead: (n: string) => `${n} कहते हैं: यह कार्ड सही है। आप यह कर सकते हैं।`,
      wait: (n: string) => `${n} कुछ भी करने से पहले आपसे बात करना चाहते हैं।`,
    },
    waiting: (n: string) => `${n} के जवाब का इंतज़ार है…`,
    note: (n: string, note: string) => `${n} का संदेश: “${note}”`,
    show: (n?: string) => (n ? `${n} को दिखाइए` : "किसी भरोसेमंद व्यक्ति को दिखाइए"),
    calendar: "मेरे कैलेंडर में जोड़िए",
    did: "मैंने यह कर दिया",
    call: (phone: string) => `${phone} पर फ़ोन कीजिए`,
    readIt: "पढ़कर सुनाइए",
    stopReading: "रोकिए",
  },
} satisfies Record<Lang, unknown>;

export const t = (lang: Lang | undefined) => STRINGS[lang ?? "en"];

/** The language the person chose on the home page (browser only). */
export function loadLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return isLang(v) ? v : "en";
  } catch {
    return "en";
  }
}
export function saveLang(lang: Lang): void {
  localStorage.setItem(LANG_KEY, lang);
}
