# Plain Post at VishwaNova (MIT-WPU): plan

The source is the VishwaNova FAQ the user pasted (2026-12-09). The team size (2–4, from a search result) and the dates are not confirmed yet.

## What the FAQ tells us

- **Category:** submit under **Social Impact**. Healthcare (cognitive disability) is the fallback.
- **Judging:**
  - Innovation 25%
  - Technical Feasibility 25%
  - Business Viability 20%
  - Presentation Quality 15%
  - Social Impact 15%
- **Video:** 3–5 minutes, shared as a Google Drive link set to "Anyone with the link can view". It **must** include:
  - the problem statement
  - the solution
  - what makes it new
  - a **working prototype demo** (not just slides)
  - the technical implementation
  - the impact

## Gaps against the judging, and how to close them

| Criterion | Where we stand | What to do |
|---|---|---|
| Innovation 25% | Strong: the supporter's verdict appears in their own name, the app never says "safe", and prompt injection is treated as a scam signal | Make "why not just ChatGPT?" one slide and 20 seconds of the video |
| Technical Feasibility 25% | A working app with 113 tests, but 6 review fixes are still open | Finish fixes I1–I6. Deploy to Vercel with a real API key. Show the test count and the architecture |
| **Business Viability 20%** | **Nothing yet: the biggest gap** | Add a business model (below) |
| Presentation 15% | No deck, no video | Build the deck and the video script (below) |
| Social Impact 15% | Easy Read output plus scam protection | Add India-specific numbers and the India localisation (below) |

## India localisation (raises Innovation, Impact and Viability)

The app is currently built for the UK/US: Seoul dates and USD fixtures.

1. Use `Asia/Kolkata` for "today" in place of `todayInSeoul`.
2. Use INR (₹) and Indian letters in the fixtures and the 5 demo letters:
   - an electricity disconnection notice (MSEDCL-style, fictional)
   - a bank KYC "update or account blocked" scam
   - a hospital appointment
   - a property tax or water bill
   - the injection test (kept as it is)
3. **Output language choice: English or Hindi** (done; Marathi dropped). Easy Read in the person's own language. Read aloud already uses the browser's speech voices, so pick a `hi-IN` or `mr-IN` voice.
4. Add India scam signs to the prompt:
   - KYC or PAN "update now"
   - electricity cut-off "tonight"
   - UPI collect requests or QR codes on letters
   - fake courier or customs fees
   - fake government seals

## Business model (for the 20%)

- **Free for individuals.** Disabled people should never pay to read their own mail.
- **B2B2C, paid by organisations that already support people:**
  - special schools and adult day centres
  - NGOs for intellectual disability
  - supported-living homes
  - parent associations

  Sell a **supporter dashboard**: one support worker can check letters for 20–50 people, with an audit trail. Price per seat, roughly ₹99–199 per person per month.
- **CSR grants and government schemes** for disability inclusion: Accessible India and the RPwD Act 2016 push for accessible information.
- **Cost:** about ₹1–3 per letter in API cost at low effort, with caching of repeated senders.
- **Next step:** a pilot with one special school or NGO in Pune. Name it in the pitch if one agrees.

Before quoting the market figures on a slide, check them against primary sources. The figures to get: the number of people with intellectual disability in India (Census 2011 or NSSO 2018), the scale of cyber fraud (I4C or NCRB), and India's ranking for scam reports.

## Video (4 min)

| Time | Content |
|---|---|
| 0:00–0:30 | Problem: Priya, 24, with an intellectual disability, gets a "your electricity will be cut tonight, pay now" letter |
| 0:30–2:30 | **Live demo** on a phone: photo → Easy Read card in Marathi → scam banner, Call button hidden → share to her brother → his verdict "Rahul says: this is a scam" appears on her card; a real bill goes to her to-do list and calendar |
| 2:30–3:15 | Tech: Next.js, Claude vision with structured output, Zod schema, safety rules in code (not only in the prompt), injection handling, tests |
| 3:15–3:45 | Business model and pilot |
| 3:45–4:00 | Impact and close |

## Order of work

1. Review fixes I1–I6. *(Done.)*
2. India localisation: timezone, INR fixtures and demo letters, India scam signs.  *(Done.)*
3. Hindi output. *(Done.)*
4. Deploy to Vercel. This needs an Anthropic API key and Upstash Redis.
5. Deck on the official PPT template, plus the video.
6. Teammates (if 2–4 is confirmed): one person on the deck, video and business research; one on testing with real users.
