# Devpost submission — copy-paste fields

All values below are ready to paste into the Devpost form. Sections follow the form pages.

---

## PROJECT OVERVIEW

**Project name**
```
Rediffusion Revived
```

**Elevator pitch** (no em dashes)
```
Dialect-speaking seniors lost radio in 1979. Rediffusion Revived is an AI radio box that reads the day's news, plays family messages, and checks in on Ah Ma, all in her own dialect.
```

**Thumbnail:** upload `video/renders/thumbnail-devpost.png`

---

## PROJECT DETAILS → About the project (Markdown)

```markdown
## Rediffusion Revived

From 1949 to 2012, almost every home in Singapore had a little brown box on the wall: Rediffusion (丽的呼声), a wired radio with over 500,000 listeners at its peak. Its storytellers were household names: Lee Dai Soh in Cantonese, Ong Toh in Hokkien. Then dialect programmes were phased out after the 1979 Speak Mandarin Campaign, and in 2012 Rediffusion went silent for good.

The people it served never stopped speaking dialect. Today, many Singaporean seniors think in Cantonese or Hokkien, live alone, and are cut off from daily news, weather, and health advisories because those now live in Mandarin, English, and apps they cannot use.

**Rediffusion Revived brings the box back as an AI radio that speaks their language.**

## What it does

- It plays on its own, at set times: morning news, an afternoon story, evening family messages. No app to open.
- One knob changes channel: News 新闻, Stories 讲古, Family 家人.
- One big button means "I'm OK" (我好好). If Ah Ma misses her daily check-in, her family is alerted.
- Family send a message in English from their own phone. After a chime, the box reads it aloud to Ah Ma in dialect.
- The listener's device is an old phone locked full-screen in a brown Rediffusion-style frame. The family member does all the setup from their own phone.

## What inspired us

A grandparent who turns on the radio out of habit and understands less of it every year. Singapore is becoming a super-aged society, and the generation most comfortable in dialect is the one most left out of the information everyone else takes for granted. Rediffusion was the technology that once spoke to them directly. Reviving it felt like the right answer.

## How we built it

- Next.js (App Router) + TypeScript + Tailwind, as an installable PWA. A listener "box" screen and a family screen, with a demo mode that puts both side by side so anyone can try it in 30 seconds without pairing devices.
- Google Gemini rewrites each news headline and family message into natural written Cantonese and Singapore Hokkien.
- Voice: Cantonese via the browser speech API and pre-generated clips; Hokkien via Singapore's own MERaLiON Hokkien TTS for demo clips.
- Pure, property-tested logic for the scheduler, the check-in deadline, and the pairing codes.
- Built with Kiro throughout: specs, steering docs, agent hooks, a custom MCP server, custom review agents, and property-based tests.

## Challenges we faced

- The real device is a 2016 Samsung Galaxy J1 (Android 5.1.1, Chrome 55, 1 GB RAM). It cannot run a modern build, has no CSS Grid, and rejects the HTTPS certificate chain most hosts use. We built a legacy-compatible box screen for it.
- Dialect is not one thing. Written Cantonese, spoken Cantonese, and Hokkien each needed their own handling, verified against native usage.
- Keeping it genuinely senior-friendly: no menus, no login, large text, one tap to start, a single action that matters.

## What we learned

Reviving something is not nostalgia. It is taking what a technology did well, speaking to people in their own language, on their own shelf, and rebuilding it with what we have now.
```

**Built with (tags)**
```
nextjs, typescript, tailwindcss, pwa, google-gemini, meralion, web-speech-api, vitest, fast-check, kiro, vercel, ffmpeg
```

**Try it out — links**
- Live app: `https://rediffusion-revived.vercel.app`
- GitHub: `https://github.com/lgf2111/rediffusion-revived`

**Demo video URL (YouTube, public):** `<paste after upload>`

---

## ADDITIONAL INFO (judges/organizers only)

**Submitter Country of Residence:** `Singapore`

**Age-of-majority checkbox:** ✅ (18+)
**Eligible-jurisdiction checkbox:** ✅

**Category:** `Resurrection`

**Public GitHub repo URL**
```
https://github.com/lgf2111/rediffusion-revived
```

**Working demo URL**
```
https://rediffusion-revived.vercel.app
```

**Testing instructions / credentials (judges only)**
```
No login required. The landing page (/) is a live demo: the Rediffusion box and the family phone appear side by side. Press the knob to change channel, press the red "I'm OK" button, and type a message in the family composer then click send, the box plays it back in Cantonese. Everything works without pairing or an account. Direct screens: /box (listener) and /family (caregiver).
```

**How your project meets the Kiro requirement**
```
Built with Kiro end to end:
- Specs (spec-driven): EARS requirements, design and tasks for box-player, family-pairing, broadcast-pipeline and check-in-alerts.
- Steering: always-on product/tech/structure docs plus fileMatch steering (senior-ux.md on box components, dialect-voice.md on the broadcast pipeline).
- Agent hooks: typecheck/lint on save, tests after each spec task, a secret-blocking PreToolUse hook, and a Stop hook that appends to docs/KIRO_USAGE.md.
- Custom agents: a senior-UX reviewer and a dialect editor.
- Property-based testing (fast-check): scheduler, check-in deadline logic, and pairing-code generation.
- MCP: Playwright for screenshots/recordings, plus a custom "rediffusion" MCP server (rewrite_in_dialect, synthesize_voice).
- Vibe coding for the mockup, then spec-driven for the MVP; the comparison is logged.
Full evidence with file paths and commits is in docs/KIRO_USAGE.md.
```

**Pre-existing code disclosure**
```
None. Scaffolded fresh with create-next-app during the submission period; all app code was written during the hackathon. Standard libraries only (Next.js, fast-check, fast-xml-parser, opencc-js, @vercel/blob) plus the public MERaLiON Hokkien TTS model. The demo video was produced with the HyperFrames HTML-to-video toolkit; its scenes, illustrations and timeline are original to this project.
```

**Bonus prizes entering:** Best Student Project: Resurrection; Bonus Blog Prize; Social Blitz (publish blog + social post first)

**Best Student Project fields**
```
LinkedIn: https://www.linkedin.com/in/lee-guan-feng
Student email: 2603062@sit.singaporetech.edu.sg
Year & degree: 2026, Degree in Infocomm Technology (Major in Software Engineering)
School: Singapore Institute of Technology
```

**Kiro Crew bonus:** leave blank (no Crew app)

**Registered for Kiroween 2025?** answer honestly (likely No)

**Submitter Type:** Individual (org name blank)

**Employee of AWS?** No
```
