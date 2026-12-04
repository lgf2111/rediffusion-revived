# Rediffusion Revived 丽的呼声

**The radio that still speaks Ah Ma's language.**

Kiroween 2026 entry · **Resurrection** category · built with [Kiro](https://kiro.dev).

![The box and the family phone, side by side](docs/screenshots/wired-demo-1440.png)

## What it is

From 1949 to 2012, **Rediffusion** (丽的呼声) was Singapore's wired radio — a little brown box in 500,000 homes, carrying news and beloved dialect storytellers (Lee Dai Soh in Cantonese, Ong Toh in Hokkien). After the 1979 Speak Mandarin Campaign, the dialect programmes went quiet, and there are still no plans to bring dialect back to free-to-air radio.

Meanwhile, Singapore is ageing fast, and many seniors who are most comfortable in **dialect** are cut off from daily news, weather, and scam warnings — and they struggle with apps.

**Rediffusion Revived** brings the box back. It's an old phone, locked full-screen in a brown Rediffusion-style frame, that sits on the shelf and **reads today's news, weather and family messages aloud in Cantonese or Hokkien.** The senior never touches an app: they turn **one knob** to change channel and press **one big button** — "我好好 / I'm OK" — to tell family they're fine. The grandchild does all the setup and sends messages from their own phone.

## Two users, by design

| The listener (Ah Ma) | The family (grandchild) |
|---|---|
| Elderly, dialect-first, won't use apps | Phone-native, does all setup |
| Sees only the box: a knob + a big button | Pairs the box, sends messages, sees check-ins |
| The box plays on its own, continuously | Types English → Ah Ma hears it in dialect |

Why an old phone can "work" for a senior who can't use modern apps: it's a **pre-configured appliance**, set up once by family and left running — like the original Rediffusion box that was simply wired into the wall.

## Try it

```bash
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY
npm run dev
```

- **http://localhost:3000** — demo mode: the box and the family phone side by side, sharing state. Tune in to live news, send a message, press I'm OK.
- **/box** — the listener screen (kiosk). Legacy-CSS so it renders even on an old Android's Chrome.
- **/family** — the grandchild's screen.

No login. A seeded demo pairing (`DEMO26`) means you can try everything instantly.

## How it works

- **News**: a Singapore RSS feed → **Gemini** rewrites each item as a warm, spoken dialect broadcast (written Cantonese / Singapore Hokkien) with an English translation → voiced with the browser's `zh-HK` voice (Hokkien uses pre-generated clips).
- **Messages**: family types English → Gemini renders it in dialect → the box chimes and plays it.
- **Check-in**: the I'm OK press is recorded; if none by the daily deadline, the family is alerted.
- Everything degrades gracefully: model fallback chain → mock; live RSS → canned headlines; TTS → text-only.

Stack: Next.js + TypeScript + Tailwind; the box is hand-written legacy-safe CSS for old devices. Pure logic (check-in deadlines, pairing codes, the shared-room message queue) is property-tested with fast-check.

## Built with Kiro

The `/.kiro` directory is part of this repo on purpose: **specs**, **hooks**, and **steering**. See **[docs/KIRO_USAGE.md](docs/KIRO_USAGE.md)** for the full, timestamped account of how Kiro shaped the build (spec-driven development, agent hooks, steering, property-based testing, device testing, the Impeccable design skill).

## Repository tour

```
.kiro/
  steering/     product, tech, structure, senior-ux (fileMatch), dialect-voice (fileMatch), win-plan
  hooks/        block-secrets, typecheck-on-save, tests-after-task, senior-ux-review, usage-log
  specs/        broadcast-pipeline, check-in-alerts, family-pairing
src/
  app/          /, /box, /family, /api/{broadcast,pairing,checkin}
  components/   box/ (legacy CSS), family/, demo/
  lib/          broadcast/ (LLM+RSS+TTS), checkin/, pairing/, store/
docs/           KIRO_USAGE.md, SUBMISSION.md, VIDEO_SCRIPT.md, BLOG_POST.md, SOCIAL_POST.md
```

## License

MIT — see [LICENSE](LICENSE).
