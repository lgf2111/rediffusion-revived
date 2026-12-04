# Broadcast Pipeline — Requirements

## Introduction
The broadcast pipeline turns a source item (a news/weather headline, or a family message) into a dialect broadcast the box can play: a spoken-style script in the chosen dialect, an English translation (for the family view and video subtitles), and audio. It is the heart of "Rediffusion Revived".

## Glossary
- **Source item**: a headline + optional summary from an SG RSS feed, or a free-text family message.
- **Dialect**: `cantonese` or `hokkien`.
- **Broadcast**: `{ id, channel, dialect, title, scriptChinese, scriptEnglish, audioUrl?, createdAt }`.

## Requirements

### R1 — Rewrite a source item into a dialect script
- WHEN given a source item and a dialect, THE SYSTEM SHALL produce `scriptChinese` written in that dialect's conventions (Cantonese: 係/唔/嘅/咗; Hokkien: Singapore Hokkien characters) and a matching `scriptEnglish`.
- THE SYSTEM SHALL keep each script within ~150 Chinese characters (≈60s spoken).
- WHEN the source is a health/weather/scam advisory, THE SYSTEM SHALL NOT invent facts and SHALL preserve numbers, dates and place names exactly.

### R2 — LLM provider is pluggable and resilient
- THE SYSTEM SHALL access the LLM through one interface (`llm.ts`) so the provider/model can change in one place.
- WHEN the preferred model is unavailable or overloaded, THE SYSTEM SHALL try the next model in the configured chain before failing.
- WHEN no API key is configured, THE SYSTEM SHALL fall back to deterministic mock scripts so the app still runs end-to-end.

### R3 — Fetch current SG news without an API key
- THE SYSTEM SHALL fetch current headlines from an SG RSS feed.
- WHEN the feed is unreachable, THE SYSTEM SHALL fall back to a bundled set of canned headlines so a demo always works offline.

### R4 — Produce audio for a script
- WHEN a broadcast is created, THE SYSTEM SHALL make audio available: for Cantonese, client-side `zh-HK` speech synthesis is acceptable; for Hokkien, a pre-generated clip from `public/audio/` may be used.
- WHEN no audio is available, THE SYSTEM SHALL still return the broadcast with text so the box can display it.

### R5 — API surface
- THE SYSTEM SHALL expose a route handler `POST /api/broadcast` that accepts `{ kind: 'news'|'message', dialect, text? }` and returns a Broadcast.
- THE SYSTEM SHALL never expose the API key to the client.

## Non-goals
Scheduling (that's `box-player`), pairing, check-ins, real telephony.
