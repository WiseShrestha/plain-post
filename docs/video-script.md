# Plain Post: VishwaNova video script (about 4 minutes)

VishwaNova's rule: 3–5 minutes, and it **must** include the problem statement, the proposed solution, what makes it new, a **working prototype demo (not just slides)**, the technical implementation, and the impact. Submit it as a Google Drive folder link with "Anyone with the link can view".

Two of you: **A** narrates and holds Priya's phone. **B** plays Rahul, the supporter, on a second phone.

## Before you record

- [ ] The app is deployed on Vercel with a real Anthropic API key and Upstash Redis. Record the **live** app reading a **printed** letter. Demo mode returns a ready-made card: never present it as the AI reading a letter.
- [ ] Print demo letters 3 (electricity cut-off scam) and 1 (water bill) from `docs/demo-letters/`, on paper.
- [ ] Two phones, both on the live site. On A's phone: Hindi chosen and the first-use notice dismissed. Run through once so the supporter is saved as "Rahul" and the name as "Priya", then clear the to-do list.
- [ ] Turn on screen recording on both phones. Also film the hands and paper with a third camera (a laptop webcam is fine).
- [ ] Do a full run-through. The card takes a few seconds to come back; leave it in, it shows it's real.
- [ ] Have a Hindi speaker check the Hindi on the card before the final take.

## Script

Slide numbers match the current deck (15 slides). Record the slides in **Present** mode, so the animations play, and let each animation finish before you cut away.

| Time | Required part | On screen | Voice-over (A unless marked) |
|---|---|---|---|
| 0:00–0:08 | Title | Slide 1 (cover). Let it play: the letter drops in, the "LOOKS LIKE A SCAM" stamp lands, then Rahul's reply appears. | "Plain Post." |
| 0:08–0:30 | Problem | Close-up: a hand pulls the printed electricity letter from an envelope. Zoom on "DISCONNECTED TONIGHT", the mobile number and "pay ₹2,500 by UPI". | "This is Priya. She's 24 and has an intellectual disability. She can read words, but not a page of formal English. Tonight a letter tells her: your electricity will be cut at 9:30. Call this number, pay by UPI, and tell us your OTP." |
| 0:30–0:50 | Problem | Slide 3 (the people who find letters hardest are the people scammers write to), then slide 4 (who struggles: four cards). | "The people who find letters hardest are the people scammers write to: older people, people with intellectual disability, people with little formal schooling, and people who think in Hindi but get letters in English." |
| 0:50–1:05 | Problem | Slide 5 (what people do today: three cards). | "Today they use a translate app, which gives them the words but not what to do, or they phone family, who aren't always there. Either way, they're alone with the letter." |
| 1:05–1:15 | Solution | Slide 6 (three steps: 01, 02, 03). | "So we built Plain Post. Take a photo, get the letter in plain words, and ask someone you trust." |
| 1:15–2:00 | **Demo** | Screen recording of A's phone, **live**: Hindi is chosen; tap "Take a photo of a letter"; photograph the printed scam letter; wait for the card. Pause on the red box. Tap पढ़कर सुनाइए so the phone reads the card aloud in Hindi for a few seconds. | "Priya chose Hindi. She takes a photo, and Plain Post reads it." *(card appears)* "The first line says what to do now: this might be a scam, don't pay yet. Then why, in short sentences. And it can read the card aloud." *(Hindi voice plays)* "Notice there's no Call button. The phone number is there, but the card tells her to ask someone first." |
| 2:00–2:40 | **Demo** | A taps "राहुल को दिखाइए" and shares the link. Cut to B's phone: Rahul opens it, sees the photo and the card, types "Don't pay. I'll call you tonight." and taps "It's a scam — don't pay". Cut back to A's phone: the answer appears on Priya's card. | A: "One tap sends it to her brother Rahul. No app to install." B: "I can see the letter and what Plain Post told her. It's a scam." *(taps)* A: "And there it is on Priya's card, in Rahul's name: this is a scam, don't pay." |
| 2:40–3:00 | **Demo** | A photographs the printed water bill (switch to English for this one, to show both). The card shows "Pay ₹840 to Sahyadri Water", the date and no warning. Tap "Show Rahul", and B taps "It's real — go ahead". Back on A's home screen, the to-do with "Rahul checked this"; tap "Add to my calendar". | "A real bill works the same way. Once Rahul says it's real, it becomes a to-do with a calendar reminder before it's due." |
| 3:00–3:25 | What's new | Slide 9 ("This letter is safe." gets struck through), then slide 10 (what's new: three cards). | "Our one hard rule: Plain Post never says a letter is safe. The AI points out risks; a person she trusts gives the final word. That rule lives in our code, not just in the prompt, and it works in English and Hindi. And the card is written in Easy Read, not as a summary." |
| 3:25–3:50 | Technical | Slide 11 (the pipeline, with dots moving along it), then slide 12 (the counter runs up to 152), then a quick scroll of the GitHub repository and `npm test` showing 152 passing. | "Under the hood: a Next.js web app sends the photo to Claude, which fills a fixed card format. Then ordinary code checks every card: no 'safe', real dates, correct weekdays. Shared letters live in Upstash Redis and are deleted after 30 days. 152 automated tests cover it." |
| 3:50–4:15 | Impact and business | Slide 13 (business model: three tiers), then slide 14 (what we'll measure and the timeline). | "Plain Post is free for people. NGOs, disability services and care homes would pay a small monthly fee per person for a supporter dashboard; that price is our proposal. Next, a pilot with [partner] in Pune, where we'll measure scams caught, letters understood without help, and deadlines met." |
| 4:15–4:30 | Close | Slide 15 (No one should face a letter alone). | "No one should face a letter alone. Plain Post: plain words, and a person you trust." |

## Notes

- **Keep the prototype on screen for about 1:45** (1:15–3:00). The rules say "not just slides", so the demo is the heart of the video.
- **Slides 2, 7 and 8 are for a live presentation.** They show screenshots of the same demo, so in the video the real recording takes their place. If time allows, slide 2 can replace the paper close-up.
- **Names:** Priya is the person reading the letter (A's phone). Rahul is her brother, who checks it (B's phone). The deck uses the same names.
- **Say only what's true.** If the pilot partner isn't confirmed, say "a special school or NGO in Pune" instead of a name. Leave out any number you haven't sourced; the slide notes say which numbers need sources.
- **Before recording, fill in the deck's placeholders** (team, names, college, live demo link, cost per letter, pilot partner), so they don't show as brackets on screen.
- **Captions:** add English captions, including under the Hindi read-aloud. It's an accessibility project, so judges will notice.
- **Length:** at a calm pace this runs about 4:30. If it's over 5:00, cut the to-do scene (2:40–3:00) to 10 seconds first.
