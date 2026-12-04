# Broadcast Pipeline — Tasks

- [x] 1. `types.ts` — Dialect, Channel, SourceItem, Broadcast.
- [x] 2. `prompt.ts` — pure prompt builder + response parser (dialect rules, length cap).
- [x] 3. `prompt.property.test.ts` + `prompt.test.ts` — fast-check + examples. (4 property tests)
- [x] 4. `llm.ts` — Gemini client with model fallback chain + mock fallback (no key).
- [x] 5. `news.ts` — SG RSS fetch + canned fallback; `news.test.ts`. (4 tests)
- [x] 6. `tts.ts` — Cantonese zh-HK + Hokkien clip mapping (clips doc in public/audio).
- [x] 7. `POST /api/broadcast` route handler; key stays server-side.
- [x] 8. Smoke script `scripts/smoke-broadcast.mjs` — hit the live pipeline, print Cantonese+Hokkien+English.
- [x] 9. Wire `/box` + `/family` demo to call the real endpoint (UI polish by Opus 5.5 + impeccable skill).
