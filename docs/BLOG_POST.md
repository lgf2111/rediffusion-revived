# Blog post (Bonus Blog Prize)

Rules: publish on any third-party blog platform (dev.to, Medium, Hashnode…) during the submission period; the post **must say it was written as part of the Kiroween 2026 hackathon**; then add the URL to the Devpost form. Edit into your own voice before publishing — original writing scores better.

---

## Bringing Singapore's dead radio back to life — in dialect — with Kiro

*Written for the Kiroween 2026 hackathon.*

My grandmother is most comfortable in Hokkien. She gets by in Mandarin, a little English. The problem is that everything that used to come to her — the news, the weather, the afternoon story — now lives in apps, in languages and interfaces that weren't built for her.

There's a specific history here. From 1949 to 2012, Singapore had **Rediffusion** (丽的呼声), a wired radio piped into half a million homes through a little brown box. It carried dialect storytellers who were household names. After the 1979 Speak Mandarin Campaign, the dialect programmes were phased out, and they never really came back.

For Kiroween's **Resurrection** category, I wanted to resurrect that box — not as nostalgia, but as something my grandma could actually use today.

### The design problem: build for someone who won't use your app

The temptation is to make "an app for seniors." But the honest truth is she won't open an app, tap through onboarding, or log in. So I split the product in two:

- **The box** is an old phone, locked full-screen in a brown frame, left on the shelf. Two controls: a knob to change channel, and a big "我好好 / I'm OK" button. It plays on its own.
- **The family phone** is where every bit of complexity lives: pairing, sending messages, seeing check-ins. My job, not hers.

That reframing — a pre-configured appliance, not an app — is the whole idea.

### Where Kiro actually helped

I'll be specific, because "I used an AI IDE" means nothing on its own.

**Device testing saved the architecture in hour one.** I had Kiro drive `adb` against the real 2016 phone I planned to use. It couldn't even open modern HTTPS sites (missing root certificate) and had no CSS Grid or modern JS. If I'd found that at 3am, the project was dead. Instead the box got a deliberately legacy-safe CSS build from the start.

**Specs for the sharp edges, vibes for the look.** I vibe-coded the visual mockup fast — great for discovering how the box should feel. But the logic that decides "did Ah Ma check in today, and should we alert the family?" is full of date-boundary traps. I wrote that as a Kiro **spec** and backed it with **property-based tests** (fast-check). The property "with no check-in, status flips to *missed* exactly at the deadline" found boundary bugs my hand-written examples missed. Same for the pairing codes — human-typed, messy, case-insensitive, no confusable characters like 0/O.

**Steering kept the dialect honest.** A steering file that loads only when I edit the broadcast code holds the rules: write *actual* Cantonese (係/唔/嘅), not Mandarin with a label; never invent facts in a weather or scam advisory. The model (Gemini) then reliably produced broadcasts a dialect speaker would recognize.

**Hooks did the chores.** Typecheck on save, run the property tests after each spec task, and — my favorite — a hook that blocks any file write containing something that looks like an API key, so a secret can never land in a commit.

### The result

Open the demo and you see the box and the family phone side by side. Type "Ah Ma, I'll visit this Sunday" in English; the box chimes and says it in Cantonese. Press I'm OK; the family sees "pressed I'm OK at 9:14am." It's small, and it's the point.

The radio that still speaks Ah Ma's language.

*(Repo + video: add links. Built with Kiro for Kiroween 2026.)*
