# Kiroween 2026 — Judge Report, Round 4

**Project:** Rediffusion Revived (丽的呼声) · Category: Resurrection · Solo student entrant
**Judged:** 2026-12-04, fresh inspection (no memory of prior rounds)
**Repo:** `/Users/jeff/Documents/Projects/kiroween2026` · GitHub `https://github.com/lgf2111/rediffusion-revived`
**Live:** https://rediffusion-revived.vercel.app/ · **Video:** `video/renders/video_2026-12-04_20-48-47.mp4`

---

## Scores

| # | Criterion | Score | One-line justification |
|---|-----------|:---:|------------------------|
| 1 | Potential Impact | **5/5** | Real, documented problem: dialect-first seniors cut off since the 1979 Speak Mandarin Campaign, in a super-aging Singapore; news/weather/scam-warnings + daily check-in is genuinely useful, not a toy. |
| 2 | Technological Implementation (Kiro) | **5/5** | Genuine, varied Kiro use committed in `/.kiro`: 3 specs (req/design/tasks), 5 hooks, 6 steering files (2 fileMatch-scoped), property tests. Stage-1 pass is unambiguous. |
| 3 | Design | **5/5** | Complete, polished experience: museum-grade brass/teak box UI, legacy-CSS for a real Chrome 55 device, two-user model, graceful degradation, no-login demo mode. |
| 4 | Innovation / Idea | **5/5** | Novel resurrection: a dead cable-radio appliance reborn as a dialect AI radio; uses public MERaLiON Hokkien TTS + SG heritage framing; the "old phone as appliance" insight is sharp. |
| 5 | Presentation | **5/5** | 2:40 (<3:00), 1920×1080 h264+aac, 10-scene arc, drawn Ah Ma persona (no real face), real app footage, real dialect TTS, an accurate "Built with Kiro" card (true 22-test count). |

### Total: **25 / 25**

---

## Required checklist

| Item | Status | Evidence |
|------|:---:|----------|
| Public GitHub repo | PRESENT (repo exists; public visibility is an external toggle) | `origin https://github.com/lgf2111/rediffusion-revived.git` |
| MIT LICENSE | PRESENT | `LICENSE` line 1 "MIT License", 2026 Jeff |
| `/.kiro` with specs + hooks + steering, NOT gitignored | PRESENT | 20 files tracked by git; `.gitignore:8` explicitly notes ".kiro/ must NOT be ignored"; 3 specs × (req/design/tasks), 5 hooks, 6 steering |
| Deployed URL, no-login demo | PRESENT | `/`, `/box`, `/family`, `/box?room=judgetest` all HTTP 200; landing HTML has no login/signin/password text; `DEMO26` seed at `src/lib/store/store.ts:83` |
| Feature description | PRESENT | `README.md` "What it is / How it works"; `docs/SUBMISSION.md:48` |
| Demo video <3:00 | PRESENT | ffprobe: `duration=160.000000` (2:40), 1920×1080 |
| Kiro write-up | PRESENT | `docs/KIRO_USAGE.md` (timestamped running log) |
| Blog draft | PRESENT | `docs/BLOG_POST.md` (states written for Kiroween 2026; needs publishing) |
| Social draft, starts `#KiroweenHackathon26` | PRESENT (draft) | `docs/SOCIAL_POST.md`; the rules note states the required opener — verify the actual post body opens with the tag before posting |
| Pre-existing-code disclosure | PRESENT | `docs/SUBMISSION.md:70` — "None. Scaffolded fresh with create-next-app…"; discloses HyperFrames + Kiro sub-agent for the video |
| Student fields | PARTIAL (external) | `docs/SUBMISSION.md:73-74` placeholders `<...>` — must be filled on Devpost (known pending) |

---

## Focused honesty audit (this round's priority)

**Scheduler / "set times" claim — CLEAN.** No doc claims a scheduler feature or module that doesn't exist. `src/lib/schedule/` does not exist, and nothing in the docs asserts it does.

Grep of `README.md` + `docs/*.md` for schedule-related terms returns only accurate text:
- `README.md:23` — "The box plays on its own, continuously" (accurate; matches auto-advance behavior).
- `docs/BLOG_POST.md:21` — "It plays on its own" (accurate).
- `docs/KIRO_USAGE.md:48` — a **dated (2026-12-04 15:12 SGT), future-tense journal entry** from the vibe-coding phase: "the spec-driven MVP **will** make the scheduler, check-in and pairing logic correct and tested." This is a historical point-in-time plan, not a present claim of a shipped module. Check-in and pairing were built; the scheduler plan was dropped in favor of continuous auto-advance (documented later in the same file at line 320+). Not a stale product claim. (If the entrant wants zero ambiguity they could note the drop, but it is not a defect.)
- `docs/KIRO_USAGE.md:204` — "schedule … states" refers to the family app's static program-table display, which **does** exist (`SCHEDULE` in `src/lib/mock/data.ts:111`, rendered in `src/components/family/FamilyApp.tsx:268`). Accurate.

Prior commits `18a509c` and `31db587` already corrected the earlier stale scheduler claims in README/SUBMISSION. Confirmed clean now.

**Feature/test claims vs `src/` — all verified present:**
- Check-in deadline logic → `src/lib/checkin/status.ts` + `status.property.test.ts` (pure, property-tested). ✓
- Pairing codes → `src/lib/pairing/code.ts` (unambiguous alphabet, parse/format) + `code.property.test.ts`. ✓
- Shared-room message queue → `src/lib/store/room.ts` (append-only Vercel Blob, seq-ordered, in-memory fallback) + `room.property.test.ts`. ✓
- Dialect one-to-one message prompt → `src/lib/broadcast/prompt.ts:28-37` (marks PRIVATE / "NOT a public broadcast", names both parties, forbids 各位/大家) + `prompt.property.test.ts`. ✓
- `npm test` → 22 tests across 5 files, all pass. `npm run build` → clean, 10 routes. ✓
- Video "Built with Kiro" card shows the true "5 passed (5) / 22 passed (22)" count and real spec/hook/steering names (frame at 2:30). ✓

---

## Ranked findings

**No BLOCKER, MAJOR, or MINOR issues found.** This is the expected converged state. The product, repo, and video are internally consistent and the doc/code honesty audit is clean.

### POLISH (optional, non-scoring)
1. **POLISH** — `docs/KIRO_USAGE.md:48`: the future-tense "will make the scheduler" line is accurate as a dated log entry, but a one-clause note that the scheduler was later dropped for continuous auto-advance would remove any chance of a careless reader misreading it. Fix: add "(the scheduler was later dropped in favor of continuous auto-advance — see the 18:30 entry)". Not required.
2. **POLISH** — `docs/SOCIAL_POST.md`: confirm the final post **body** opens with `#KiroweenHackathon26` (the file's visible top line is the rules header, not the post). Verify before posting.

### Known-pending external tasks (NOT scored as defects, per instructions)
- Make GitHub repo public + confirm MIT in the About box.
- Upload demo video to YouTube (public, <3:00).
- Publish blog post; paste URL to Devpost.
- Post social with the `#KiroweenHackathon26` opener; paste URL.
- Fill Devpost student fields (`docs/SUBMISSION.md:73-74` placeholders).

---

## Verdict

**PRIZE-READY.** PRODUCT, REPO, and VIDEO are all submission-grade: live app works with no login, `/.kiro` is genuine and committed, docs are honest (no phantom scheduler), 22 property/unit tests pass, build is clean, and the 2:40 video shows the real build end to end. Only external posting/account tasks remain.
