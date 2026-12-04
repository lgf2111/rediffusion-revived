# Broadcast Pipeline — Design

## Modules (all under `src/lib/broadcast/`)
- `types.ts` — `Dialect`, `SourceItem`, `Broadcast`, `Channel`.
- `llm.ts` — one interface `rewriteToDialect(item, dialect): Promise<{scriptChinese, scriptEnglish, title}>`.
  - Gemini client. Model chain from `tech.md`: `gemini-3.1-pro-preview` → `gemini-3.1-flash-lite` → `gemini-3.5-flash`. Tries each; on 429/5xx/unavailable, advances.
  - `thinkingBudget: 0` for latency. Reads `GEMINI_API_KEY` from `process.env` (server only).
  - No key → `mockRewrite` (deterministic, from a small built-in table) so the pipeline always returns something.
- `prompt.ts` — builds the dialect prompt from the rules in `.kiro/steering/dialect-voice.md` (tone, length, no-invention). Pure function → property-testable (never exceeds length budget; always asks for both scripts).
- `news.ts` — `fetchHeadlines(): Promise<SourceItem[]>` from an SG RSS feed (CNA). Parses titles/summaries. On failure → `CANNED_HEADLINES`.
- `tts.ts` — client helper: pick `zh-HK` voice for Cantonese via Web Speech API; map Hokkien to a `public/audio/*.mp3` clip when present. Pure mapping logic is testable.

## Route handler
`src/app/api/broadcast/route.ts` (POST). Validates body, calls `news.ts` (for `kind:'news'`) or uses `text` (for `kind:'message'`), then `llm.rewriteToDialect`, returns `Broadcast` JSON. Key stays server-side.

## Resilience ladder (each step degrades, never crashes)
1. Live model A → B → C
2. No/failed LLM → mock rewrite
3. Live RSS → canned headlines
4. TTS available → audio; else text-only

## Testing
- `prompt.test.ts` (unit) + `prompt.property.test.ts` (fast-check): for any source text and dialect, the prompt includes the dialect markers and the length cap, and output parsing yields both scripts.
- `news.test.ts`: canned fallback returns ≥1 item; RSS parser handles a sample feed fixture.
- LLM live calls are not unit-tested (network); covered by a manual smoke script.
