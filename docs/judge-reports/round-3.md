# Kiroween 2026 — Judge Report, Round 3

**Project:** Rediffusion Revived 丽的呼声 · Category: Resurrection · Solo student entrant
**Judged:** fresh, against the repo at `/Users/jeff/Documents/Projects/kiroween2026`, the live app, and the demo video.
**Verification run this round:** `npm test` → 22 passed (5 files); `npm run build` → clean, 12 routes; live `/`, `/box`, `/family`, `/box?room=X` all HTTP 200; demo video probed at 160.0s (2:40) with an AAC audio stream; 8 video frames + 2 UI frames inspected.

---

## Scores

| # | Criterion | Score | One-line justification |
|---|-----------|:-----:|------------------------|
| 1 | Potential Impact | **5/5** | Real, documented audience (dialect-first seniors cut off since the 1979 Speak Mandarin Campaign; super-aged, isolated SG), real daily use (news/weather/scam warnings + check-in), split so the senior touches only two controls. |
| 2 | Technological Implementation (Kiro) | **5/5** | Genuine, varied, evidenced Kiro use: 3 specs (EARS + design + tasks), 5 hooks, 6 steering files (2 fileMatch), 18 fast-check property tests across 4 real modules, adb device testing, Impeccable skill, a HyperFrames sub-agent whose false "128 tests" claim the entrant caught and corrected. Stage-1 pass is unambiguous. |
| 3 | Design (complete polished product) | **5/5** | Period-authentic teak/brass/grille box face, drawn-persona motion intro, three channels, signal-and-queue messages, power button, EN/简/繁 toggle, legacy Chrome-55-safe box CSS, graceful degradation at every external hop. Complete product, not a prototype. |
| 4 | Innovation / Idea | **4/5** | Strong, specific resurrection (a named 1949–2012 institution reborn as a dialect appliance) using public SG resources (RSS, MERaLiON Hokkien TTS). Docked one point: core tech (LLM rewrite + browser TTS) is now common; the novelty is in framing and audience, not mechanism. |
| 5 | Presentation | **5/5** | 2:40 demo (under cap) with audio track, clear arc (box alive → 1979 silenced → isolation → phone-as-box → live news → family presence → I'm OK → Kiro → end card), real app footage + real Cantonese clips, drawn Ah Ma (no real face). |

### Total: **24 / 25**

---

## Required checklist

| Item | Status | Evidence |
|------|:------:|----------|
| Public GitHub repo + MIT LICENSE in About | **PARTIAL** | `LICENSE` is MIT (`Copyright (c) 2026 Jeff`). Repo URL `github.com/lgf2111/rediffusion-revived` in SUBMISSION.md. Public/About-badge state is the entrant's to confirm logged-out (external, pending). |
| `/.kiro` with specs + hooks + steering, not gitignored | **PRESENT** | `git check-ignore .kiro` → not ignored. 3 specs (`broadcast-pipeline`, `check-in-alerts`, `family-pairing`, each requirements+design+tasks), 5 hooks, 6 steering files. |
| Deployed URL, no-login demo | **PRESENT** | `https://rediffusion-revived.vercel.app/` returns the seeded demo (DEMO/RD code, demo state, no account). `/box`, `/family`, `/box?room=X` all 200. |
| Feature description | **PRESENT** | README + SUBMISSION.md "What it does". |
| Demo video < 3:00 | **PRESENT** | `video/renders/video_2026-12-04_20-48-47.mp4` = 160.0s, has AAC audio. YouTube upload still pending (external). |
| Kiro write-up (`docs/KIRO_USAGE.md`) | **PRESENT** | Timestamped log + paste-ready SUMMARY section. |
| Blog draft (`docs/BLOG_POST.md`) | **PRESENT** | Full draft; says "Written for the Kiroween 2026 hackathon." Publishing pending (external). |
| Social draft, starts `#KiroweenHackathon26` | **PRESENT** | `docs/SOCIAL_POST.md` opens with the required tag (in the rules block and draft). Posting pending (external). |
| Pre-existing-code disclosure | **PRESENT** | SUBMISSION.md line 70: "None… scaffolded fresh… The demo video was produced with the HyperFrames toolkit (HTML-to-video) and a Kiro sub-agent; its scenes, SVG illustration and timeline are original." Video toolchain now disclosed as required. |
| Student fields | **MISSING (external)** | Placeholders in SUBMISSION.md; entrant's to fill tonight. Not scored. |

---

## Accuracy / honesty check (this round's focus)

- **README scheduler claim:** FIXED. README has no "scheduler" or "set times" claim; the two-user table now reads "The box plays on its own, continuously," matching the code (continuous auto-advance, no `src/lib/schedule/`). Confirmed `src/lib/schedule/` does not exist.
- **SUBMISSION.md still claims a scheduler:** NOT FIXED. `docs/SUBMISSION.md:48` ("Check-in, pairing codes and **the scheduler** are pure functions, property-tested with fast-check") names a module that does not exist. This paragraph is the "How we built it" text meant to be pasted into Devpost, so the false claim would ship to judges. See MAJOR-1.
- **Video toolchain disclosure:** PRESENT (SUBMISSION.md:70).
- **Claimed property-tests/features all exist in `src/`:**
  - check-in deadlines → `src/lib/checkin/status.ts` (`checkInStatus`, `shouldAlert`, `deadlineOn`) + `status.property.test.ts`. ✓
  - pairing codes → `src/lib/pairing/code.ts` (confusable-free alphabet, `parseCode`/`formatCode`/`isValidCode`) + `code.property.test.ts`. ✓
  - shared-room queue → `src/lib/store/room.ts` (append-only `addMessage`/`messagesSince`, presence) + `room.property.test.ts`. ✓
  - dialect message prompt → `src/lib/broadcast/prompt.ts` one-to-one `kind:"message"` branch (forbids 各位/大家/阿公) + `prompt.property.test.ts`. ✓
  - Test totals as stated: 22 tests / 5 files (18 property-based across pairing 4, checkin 4, prompt 5, room 5; plus news 4 example). The video's "22 tests / 5 files" matches; the entrant already caught and corrected the sub-agent's false "128 tests."

---

## Ranked findings

### MAJOR-1 — SUBMISSION.md claims a nonexistent "scheduler" module in the Devpost paste text
- **Where:** `docs/SUBMISSION.md:48` ("…Check-in, pairing codes and the scheduler are pure functions, property-tested with fast-check…").
- **Why it matters:** The README was corrected to drop the scheduler, but this paragraph — the one explicitly meant to be copied into the Devpost "How we built it" field — still asserts a property-tested scheduler that has no counterpart in `src/lib/` (verified: no `src/lib/schedule/`, no scheduler function anywhere). Under Technological Implementation, judges cross-check doc claims against code; an unsupported "property-tested scheduler" claim is exactly the honesty gap flagged this round, and it would be the public-facing version of it.
- **Fix:** Replace "Check-in, pairing codes and the scheduler" with "Check-in, pairing codes and the shared-room message queue" (the three modules that are in fact property-tested). One-line edit; no code change.

### MINOR — none found
No MINOR issues found.

### POLISH-1 — KIRO_USAGE.md forward-looking "scheduler" line reads as a present feature out of context
- **Where:** `docs/KIRO_USAGE.md:48` ("…the spec-driven MVP will make the scheduler, check-in and pairing logic correct and tested").
- **Why it matters:** This is honest historical narration (a past intent, future tense) and is accurate in context, but a skimming judge could misread it as a shipped scheduler. Low risk since it's dated log prose, not a feature claim.
- **Fix:** Optional — change "the scheduler, check-in and pairing logic" to "the check-in and pairing logic" to avoid any residual scheduler reference. Not required.

*(External posting tasks — YouTube upload, publish blog, post social, fill Devpost student fields — are known pending and are excluded from this ranking per instructions.)*

---

## Verdict

**PRODUCT: prize-ready. REPO: prize-ready. VIDEO: prize-ready.** Build and tests are green, the live demo works with no login, Kiro use is deep and genuinely evidenced, and the accuracy gaps from prior rounds are resolved except one. **Single highest-leverage remaining fix:** correct the one word on `docs/SUBMISSION.md:48` — "scheduler" → "shared-room message queue" — so the text pasted into Devpost matches the code and closes the last honesty gap. After that, only the external posting/student-field tasks remain.
