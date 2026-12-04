# Devpost submission, Rediffusion Revived

Everything needed to fill the Devpost "Enter a Submission" form. Copy/paste from here. Update this file whenever the project changes, then re-paste.

---

## ⏱ BEFORE YOU SUBMIT TONIGHT, the only things left (all external, I can't do them for you)

1. [ ] **GitHub repo is PUBLIC** and MIT shows in the About section (open it logged-out to confirm). Latest code is pushed.
2. [ ] **Upload the demo video to YouTube** (public or unlisted), from `video/renders/video_2026-12-04_20-48-47.mp4`. Confirm audio plays. Paste the URL below + in Devpost.
3. [ ] **Publish the blog post** (`docs/BLOG_POST.md` → dev.to or Medium). Paste the URL below.
4. [ ] **Post the social post** (`docs/SOCIAL_POST.md`, starts with #KiroweenHackathon26). Paste the URL below.
5. [ ] **Fill the student fields** (LinkedIn, student email, year/degree, school) below + in the private Devpost field.
6. [ ] Paste the live app URL (https://rediffusion-revived.vercel.app) and demo note "no login, demo mode on the landing page; two-device mode via the 'Try it on two devices' links" into Devpost.

Everything else (repo, .kiro, deployed app, feature description, Kiro write-up) is already done and in this repo.

---

## Project name
Rediffusion Revived 丽的呼声

## Elevator pitch (max 200 chars)
Singapore's 1949–2012 wired radio, reborn. An old phone becomes a dialect "Rediffusion box" that reads today's news and family messages aloud in Cantonese/Hokkien, for seniors left behind by apps.

## Category
Resurrection

## Bonus prizes to select
- **Best Student Project: Resurrection** (entrant is a Singapore student, provide LinkedIn, student email, year/degree, school)
- **Bonus Blog Prize** (see docs/BLOG_POST.md, publish and add URL)
- **Social Blitz Prize** (see docs/SOCIAL_POST.md, post with #KiroweenHackathon26 and add URL)

> Not eligible / not claiming: Startup (not a founder), Ghost of Kiroween Past (did not register for 2025), Kiro Crew App (no Crew app built).

---

## Built with (tags)
next.js, typescript, tailwindcss, google-gemini, web-speech-api, rss, vitest, fast-check, kiro

## What it does
Rediffusion Revived brings back Singapore's wired radio box (丽的呼声, 1949–2012) as a device for dialect-speaking seniors. An old phone, locked full-screen in a brown Rediffusion-style frame, sits on the shelf and reads the day's news, weather and family messages aloud in **Cantonese or Hokkien**. The senior uses exactly two controls: a **knob** to change channel (News 新闻 / Stories 讲古 / Family 家人) and a big **我好好 / "I'm OK"** button for a daily check-in. If they don't check in by the deadline, the family is alerted. The grandchild does all setup and sends messages from their own phone; they type in English and Ah Ma hears it in dialect after a chime.

## Inspiration
After the 1979 Speak Mandarin Campaign, dialect broadcasting was phased out, and there are still no plans to return it to free-to-air radio. A generation of seniors who think and feel in Hokkien, Cantonese, Teochew are quietly shut out of daily information, and they can't use the apps that replaced the radio. Rediffusion was a box that was simply *there*, wired into the wall. We wanted to bring that back: no app to learn, just the warm voice of the old box, in the language they actually speak.

## How we built it
Next.js + TypeScript + Tailwind. A Singapore RSS feed provides live headlines; Google Gemini rewrites each into a short, warm, spoken dialect script (written Cantonese / Singapore Hokkien) plus an English translation; the browser's `zh-HK` voice speaks the Cantonese. Hokkien script generation is live; Hokkien audio via Singapore's own MERaLiON Hokkien TTS is a documented stretch goal, with a character read-out fallback. The "box" screen is hand-written legacy-safe CSS so it renders on genuinely old Android devices. Check-in deadlines, pairing codes and the shared-room message queue are pure functions, property-tested with fast-check. A demo mode puts the box and the family phone side by side in one browser tab so anyone can try the whole loop in 30 seconds.

## Challenges we ran into
- **The real device.** We tested on an actual 2016 Samsung (Android 5.1.1, Chrome 55). It can't even open modern HTTPS sites (missing root cert) and lacks CSS Grid/modern JS. That forced a legacy-safe box build, discovered in hour one via device testing, not at 3am.
- **Dialect, not Mandarin.** Getting genuinely written Cantonese (係/唔/嘅) and Singapore Hokkien characters, not Mandarin with a label, took prompt steering and a model fallback chain (models shifted mid-build).
- **Designing for a user who won't use apps.** The answer was to split the product: the senior only ever sees a two-control appliance; all complexity lives on the family's phone.

## What we learned
Spec-driven development paid off most on the edge-case logic (date boundaries in check-ins, messy human-typed pairing codes), where property-based tests caught cases examples would miss. Vibe-coding was faster for finding the look; specs made the logic correct.

## What's next
Live Hokkien voice on-device (currently pre-generated), real push alerts for missed check-ins, a Teochew channel, and a cheap dedicated hardware box with a real knob.

---

## Required submission fields
- **Public GitHub repo:** https://github.com/lgf2111/rediffusion-revived (MIT license visible in About; `/.kiro` committed)
- **Working app URL:** https://rediffusion-revived.vercel.app, demo mode, no login
- **Demo video (<3 min, public YouTube):** <add URL>, script in docs/VIDEO_SCRIPT.md
- **How Kiro was used:** see docs/KIRO_USAGE.md (paste the summary section)
- **Blog post URL:** <add after publishing docs/BLOG_POST.md>
- **Social post URL:** <add after posting docs/SOCIAL_POST.md>
- **Pre-existing code disclosure:** None. Scaffolded fresh with create-next-app during the submission period; all app code written during the hackathon. Uses standard libraries (Next.js, fast-check, fast-xml-parser, opencc-js, @vercel/blob) and the Google Gemini API for dialect text and Cantonese voice. The demo video was produced with the HyperFrames toolkit (HTML-to-video) and a Kiro sub-agent; its scenes, SVG illustration and timeline are original to this project.

## Student prize fields (fill before submitting)
- LinkedIn: https://www.linkedin.com/in/lee-guan-feng
- Student email: 2603062@sit.singaporetech.edu.sg
- Year & degree: 2026, Degree in Infocomm Technology (Major in Software Engineering)
- School: Singapore Institute of Technology
