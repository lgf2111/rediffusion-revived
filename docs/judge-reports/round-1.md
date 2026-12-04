# Kiroween 2026 — Judge Report, Round 1

**Project:** Rediffusion Revived 丽的呼声 · **Category:** Resurrection · **Entrant:** solo student (Singapore)
**Judged:** against live repo, live app (https://rediffusion-revived.vercel.app), and the 2:40 demo video.
**Stance:** strict. Evidence-based. Nothing fixed, judged only.

---

## Scores

| # | Criterion | Score | One-line justification |
|---|-----------|-------|------------------------|
| 1 | Potential Impact | **5/5** | A real, specific audience (dialect-first seniors cut off since the 1979 Speak Mandarin Campaign; super-aged SG; seniors living alone) with a concrete daily use and a check-in safety angle — not a generic "for seniors" claim. |
| 2 | Technological Implementation (Kiro) | **5/5** | Deep, varied, *genuine* Kiro use: 3 specs with EARS requirements, 5 well-formed hooks, 6 steering files (2 fileMatch), property tests (22 pass), real-device adb testing, Impeccable skill — all logged in `docs/KIRO_USAGE.md` with commit evidence. Stage-1 pass. |
| 3 | Design | **4/5** | A complete two-sided product (box kiosk + family phone + demo mode), period-authentic craft, EN/简/繁 toggle, resilience ladder. Not a POC. Loses a point for the known mobile label-wrap polish and demo depending on Gemini latency. |
| 4 | Innovation / Idea | **5/5** | Novel resurrection of a named local artifact (Rediffusion, Lee Dai Soh/Ong Toh); the "appliance not app" split is a genuine design insight; uses public resources (SG RSS, MERaLiON Hokkien TTS, Gemini dialect). |
| 5 | Presentation | **4/5** | 2:40 (under 3:00), clear arc (box → 1979 silence → isolation → revival → family → I'm OK → Kiro → end card), bilingual subs, shows the real app and the real `.kiro/` tree. Loses a point for a subtitle sync slip at ~0:08 and the video not yet on a public YouTube URL. |

**Total: 23 / 25.**

---

## Required submission checklist

| Item | Status | Evidence |
|------|--------|----------|
| Public GitHub repo + MIT LICENSE | **PRESENT** | `origin` = https://github.com/lgf2111/rediffusion-revived; `LICENSE` first line "MIT License"; README links it. (Judge must confirm repo is public + License shows in About — can't verify visibility from here.) |
| `/.kiro` with specs/hooks/steering, not gitignored | **PRESENT** | `.kiro/specs/` (3), `.kiro/hooks/` (5 JSON), `.kiro/steering/` (6 md). `.gitignore` explicitly says ".kiro/ must NOT be ignored." EARS requirements are genuine, not stubs. |
| Working deployed app URL, no-login demo | **PRESENT** | `/`, `/box`, `/family`, `/box?room=X` all HTTP 200; landing renders 丽的呼声 / 我好好 / channel labels; seeded `DEMO26` pairing in `src/lib/store/store.ts`; live `POST /api/broadcast` returns real Gemini written-Cantonese (`gemini-3.1-flash-lite`). |
| Text description of features | **PRESENT** | `docs/SUBMISSION.md` (what it does / how built / challenges) + README. |
| Demo video < 3:00, shows it working | **PARTIAL** | File is 160.0s with AAC audio and shows real app footage — but no public YouTube URL in `SUBMISSION.md` (`<add URL>`). Not submittable until uploaded. |
| Kiro write-up (`docs/KIRO_USAGE.md`) | **PRESENT** | Long timestamped log + a paste-ready SUMMARY section. Strong. |
| Blog post draft (`docs/BLOG_POST.md`) | **PRESENT (draft)** | Full draft, says "Written for the Kiroween 2026 hackathon." Not yet published; no URL. |
| Social post draft, starts `#KiroweenHackathon26` | **PRESENT (draft)** | `docs/SOCIAL_POST.md` first line is `#KiroweenHackathon26`. Not yet posted; no URL. |
| Pre-existing code disclosure | **PRESENT** | `SUBMISSION.md`: "None. Scaffolded fresh with create-next-app… all app code written during the hackathon." Lists standard libs + MERaLiON. |
| Student prize fields (LinkedIn, email, year, school) | **MISSING** | `SUBMISSION.md` has `<...>` placeholders. Required for the Best Student Project prize being claimed. |

Build & tests (verified locally): `npm test` → **22 passed** (5 files, incl. property tests). `npm run build` → **clean**, 10 routes, TypeScript passes.

---

## Ranked findings (fix top-down)

### BLOCKER-1 — Demo video not on a public YouTube URL
- **What:** The submission requires a public YouTube link < 3 min. The file exists (`video/renders/video_2026-12-04_20-24-41.mp4`, 160s, has audio) but `docs/SUBMISSION.md` still has `Demo video … <add URL>`. Without the public link the entry is incomplete and Presentation can't be scored by actual judges.
- **Fix:** Upload the mp4 to YouTube (public/unlisted), title for Kiroween 2026, paste URL into Devpost + `SUBMISSION.md`. Confirm audio plays on YouTube and the end-card URL (`github.com/lgf2111/rediffusion-revived`) resolves.

### BLOCKER-2 — Student prize fields are placeholders
- **What:** `SUBMISSION.md` → LinkedIn / student email / year & degree / school are all `<...>`. The Best Student Project: Resurrection prize ($1.5k + Kiro Pro Max) cannot be awarded without them.
- **Fix:** Fill the four fields before submitting; use the student email the school issues.

### BLOCKER-3 — Blog and social posts not published
- **What:** Both bonus prizes require a *published* URL during the submission period. Only drafts exist; `SUBMISSION.md` has `<add after publishing>` / `<add after posting>`.
- **Fix:** Publish the blog (dev.to/Medium) and post the social (with the screenshot/clip), paste both URLs. These are the two easiest incremental prizes to bank.

### MAJOR-1 — Must confirm GitHub repo is public with MIT in About
- **What:** Checklist demands a *public* repo and MIT License visible in the About section. The local remote points to it, but visibility/About can't be verified from the workspace. If private, Stage 1 fails outright.
- **Fix:** Open the repo logged-out; set it public; add MIT via the License selector so it shows in About; push the latest commit (local is ahead of what judges may see; `bc40cd5` is the tip).

### MAJOR-2 — Live demo depends on Gemini latency with no visible "demo without a key" path for judges
- **What:** `/api/broadcast` live hits Gemini (returned real Cantonese in ~1s today), but Gemini preview/flash models were flaky during the build (logged "high demand"/timeouts). If a model stalls while a judge is clicking, the demo can hang before the mock fallback. The resilience ladder exists in code, but a judge watching a 3-5s spinner may read it as broken.
- **Fix:** Verify the fallback trips fast (short timeout → mock) under a forced failure; keep the "Connecting…" state short; consider pre-warming or a cached first broadcast so the very first judge click is instant.

### MINOR-1 — Video subtitle sync slip at ~0:08
- **What:** At ~0:08 the Chinese line reads 今日天氣，有雷雨，出門記得帶遮 (the Cantonese weather broadcast) while the English subtitle under it reads "For sixty years this little box spoke to Singapore." The two lines don't correspond; a bilingual judge will notice the mismatch in the opening hook.
- **Fix:** Re-time so the English gloss matches the Chinese line shown (or move the "sixty years" narration off the weather-line frame).

### MINOR-2 — Spec depth is uneven
- **What:** Only `broadcast-pipeline` has all three spec docs (requirements/design/tasks). `check-in-alerts` and `family-pairing` have requirements + tasks but no `design.md`. Requirements are genuine EARS, so this is not a Stage-1 risk, but a strict Technological-Implementation judge reading the specs will see the thinner two.
- **Fix:** Add a short `design.md` to each (even half a page) to show consistent spec-driven rigor, or note in KIRO_USAGE why design was folded into the pure-function + property-test layer for those two.

### MINOR-3 — Two-phone room mode not self-evidently working to a judge
- **What:** `/box?room=X` and `/api/presence?room=X` return 200, but a logged-out judge needs to know to open `/box?room=JUDGE1` and `/family?room=JUDGE1` in two tabs; nothing on the landing page advertises the shareable room URL. Risk: judges only see single-tab demo mode and miss the live presence/message sync.
- **Fix:** Add a "Open on two devices" affordance on the landing page that generates and shows the paired `?room=` links.

### POLISH-1 — Mobile "I'm OK" label can wrap on narrowest phones
- **What:** Logged in KIRO_USAGE as a known cosmetic issue (framed I'm OK button wraps its label on the smallest viewports). Functional, not blocking.
- **Fix:** Shrink label/font or widen the framed button at <360px.

### POLISH-2 — README references a screenshot that may not exist
- **What:** README embeds `docs/screenshots/wired-demo-1440.png` as the hero image. Confirm it's present and committed so the repo's front page isn't a broken image to judges.
- **Fix:** Verify the file exists in the pushed tree.

---

## Verdict

**Not submission-ready *tonight* as-is — but the gap is paperwork, not product.** The build itself is prize-grade: genuine deep Kiro use, a real audience, a complete polished two-sided experience, a novel resurrection, and a strong 2:40 film. Three BLOCKERs are all "publish and paste a URL" tasks, not engineering.

**Single highest-leverage fix:** upload the demo video to public YouTube and paste its URL (plus the blog + social URLs and student fields) into `docs/SUBMISSION.md` / Devpost — that one action flips the entry from incomplete to a serious contender for Best Resurrection and a lock for Best Student Project: Resurrection.
