---
inclusion: always
---

# Tech

- **Next.js (App Router) + TypeScript (strict) + Tailwind CSS.** Installable PWA (manifest + service worker).
- **Tests:** Vitest + **fast-check** for property-based tests on pure logic (scheduler, check-in deadlines, pairing codes). Keep that logic in pure functions under `src/lib/` so it is testable.
- **Backend (MVP):** Next.js route handlers + a hosted store (Supabase or Vercel KV) for pairing, messages, check-ins. Mockup uses in-memory/fake data.
- **LLM:** rewrites headlines/messages into dialect-style scripts. Provider is behind one interface in `src/lib/broadcast/llm.ts`.
- **Voice:**
  - Cantonese: browser Web Speech API (`zh-HK` voice) first, cloud TTS as an upgrade.
  - Hokkien: MERaLiON-OmniVoice-Hokkien-TTS (needs CUDA). Pre-generate demo clips on Colab into `public/audio/`. Live Hokkien is a stretch goal.
- **Device constraints (box):** foreground-only playback (keep the app open, on the charger, screen-pinned); one user tap to unlock audio; Wake Lock API to keep the screen on where supported; service worker caches today's broadcasts for offline playback.
- **The real box device is a Samsung Galaxy J1 Ace (SM-J111F), Android 5.1.1, Chrome 55, 1 GB RAM, 480×800.** Verified via adb on 2026-12-04:
  - Sites chaining to **ISRG Root X1** (Vercel, GitHub Pages, Let's Encrypt) fail with `ERR_CERT_AUTHORITY_INVALID`. For filming, serve the box over USB with `adb reverse tcp:3000 tcp:3000` → `http://localhost:3000/box`, or install ISRG Root X1 as a user CA on the phone.
  - Chrome 55 has no CSS Grid (57+), no ES modules (61+), no optional chaining, and no Wake Lock. The box page needs a legacy-compatible build: ES5 output, flexbox only, audio files from the server (no on-device speech synthesis).
  - Design the box for a 480×800 portrait screen first.
- **Secrets:** `.env.local` only. Never hard-code keys.
