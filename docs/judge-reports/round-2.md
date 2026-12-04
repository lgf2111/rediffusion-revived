# Kiroween 2026 — Judge Report (Round 2)

**Project:** Rediffusion Revived 丽的呼声 · **Category:** Resurrection · **Entrant:** solo student (Singapore)
**Judged:** fresh, no memory of prior rounds. Evidence gathered from the repo, a live build/test run, the deployed app, and the demo video.

**Stage 1 (pass/fail — fits theme + genuine Kiro use):** PASS. The project is squarely a resurrection (Singapore's 1949–2012 Rediffusion box) and `.kiro/` holds real specs, steering and hooks that map to shipped code (see Criterion 2).

---

## Scores

| # | Criterion | Score | One-line justification |
|---|-----------|-------|------------------------|
| 1 | Potential Impact | **5/5** | A real, documented audience (dialect-first seniors cut off since the 1979 Speak Mandarin Campaign) in a super-aging city; the one-button check-in gives it a safety dimension beyond nostalgia. |
| 2 | Technological Implementation (Kiro) | **5/5** | Genuine, varied Kiro use: 3 full specs (req+design+tasks each), 6 steering files incl. 2 fileMatch, 5 hooks, fast-check property tests (22 tests, all green), and real `adb` device testing that changed the architecture — all timestamped in `docs/KIRO_USAGE.md`. |
| 3 | Design | **4/5** | Complete, polished two-sided product (skeuomorphic box + family phone + side-by-side demo), legacy-CSS for a real 2016 phone; loses one point for small claim/implementation gaps (no scheduler despite "scheduled times" framing). |
| 4 | Innovation / Idea | **5/5** | Novel "appliance not an app" reframing for non-app users; uses public resources (SG RSS, Gemini, MERaLiON Hokkien TTS); the two-phone presence+ping mode is a thoughtful original touch. |
| 5 | Presentation | **4/5** | 2:40 video (<3:00), 1080p, warm and emotionally clear, opening hook subtitle now matches its gloss; held at 4 because the video has no music/SFX bed and is not yet posted to YouTube (entrant to-do). |

### Total: **23 / 25**

---

## Required checklist

| Item | Status | Evidence |
|------|--------|----------|
| Public GitHub repo | **PRESENT** | `https://github.com/lgf2111/rediffusion-revived` returns 200; API `"private": false`; `git ls-remote origin HEAD` == local HEAD `cd71509` (latest code pushed). |
| MIT LICENSE | **PRESENT** | `LICENSE` is MIT (`Copyright (c) 2026 Jeff`); GitHub API reports license set. (Visible-in-About is cosmetic; file is correct.) |
| `/.kiro` with specs+hooks+steering, not gitignored | **PRESENT** | `.kiro/` tracked; `.gitignore` explicitly notes ".kiro/ must NOT be ignored". 3 specs, 5 hooks, 6 steering files. |
| Working deployed URL, no-login demo | **PRESENT** | `/`, `/box`, `/family`, `/box?room=…` all return 200; README + SUBMISSION state "No login" + seeded `DEMO26`. |
| "Try it on two devices" affordance | **PRESENT** | `src/components/landing/LandingContent.tsx:163-192` (`TwoDeviceLinks`); string "Try it on two devices" found in live landing HTML. |
| Feature description | **PRESENT** | `docs/SUBMISSION.md` "What it does" + README. |
| Demo video <3:00 showing it work | **PRESENT (local), POSTING PENDING** | `video/renders/video_2026-12-04_20-48-47.mp4`, ffprobe duration 160.0s, 1920×1080, has audio stream. Shows box UI, I'm OK confirmation, end card. YouTube upload is entrant to-do. |
| Kiro write-up | **PRESENT** | `docs/KIRO_USAGE.md` (404 lines), timestamped running log. |
| Blog draft | **PRESENT** | `docs/BLOG_POST.md`, states "Written for the Kiroween 2026 hackathon." Publishing pending. |
| Social draft (starts `#KiroweenHackathon26`) | **PRESENT** | `docs/SOCIAL_POST.md` body opens with `#KiroweenHackathon26`. Posting pending. |
| Pre-existing-code disclosure | **PRESENT** | `docs/SUBMISSION.md`: "None. Scaffolded fresh with create-next-app… Uses standard libraries… and the public MERaLiON Hokkien TTS model." (See MINOR-1.) |
| Student fields | **MISSING (placeholders)** | `docs/SUBMISSION.md` LinkedIn/email/year/school are `<...>`. Entrant to-do (private Devpost field). |

---

## Ranked findings (engineering / product only; external posting excluded)

### MINOR
- **MINOR-1 — "Scheduler" is claimed but not implemented.**
  `README.md` ("Pure logic (scheduler, check-in, pairing codes) is property-tested") and the workspace structure/win-plan reference a `box-player` spec and a `src/lib/schedule/` scheduler. Neither exists: `.kiro/specs/` has only `broadcast-pipeline`, `check-in-alerts`, `family-pairing`, and `src/lib/` has no `schedule` dir (continuous auto-advance stands in for "plays at scheduled times"). A judge reading the README and grepping the code will notice. **Fix:** either soften README to "check-in and pairing codes are property-tested" and the box "plays continuously / tunes by channel" (drop "scheduler" + "at scheduled times"), or add a tiny pure `nextBroadcastAt` in `src/lib/schedule/` with one property test. The doc edit is the smaller, honest fix.

- **MINOR-2 — Pre-existing-code disclosure omits the HyperFrames/sub-agent toolchain.**
  `docs/SUBMISSION.md` says disclosure "None," but `KIRO_USAGE.md` (2026-12-04 20:30) documents the demo video was built with HyperFrames via a sub-agent. The video is a submission artifact, not shipped app code, so "None" is defensible for *code*; still, a strict judge prefers the tool named. **Fix:** add one line to the disclosure: "Demo video assembled with the HyperFrames tool; all app code original."

### POLISH
- **POLISH-1 — Specs are thin (6–11 line tasks files, ~20–36 line docs).**
  Each spec has all three files and the EARS requirements are legitimate, but tasks are terse checklists. Not a defect (they map accurately to real files and tests), but deeper design/tasks would strengthen the "spec-driven" story if time allows. No action required to be prize-ready.

- **POLISH-2 — Demo video has no music/SFX bed.**
  Self-documented honest rough edge (`KIRO_USAGE.md` tail). The silence is noticeable against the 2025 polished-winner bar. A quiet CC0 ambient bed and a soft chime on the I'm OK press would lift Presentation. Optional given the deadline.

- **POLISH-3 — MIT not shown in GitHub "About".**
  The LICENSE file is correct and detected by GitHub's API, but the submission checklist wants it visible in the About sidebar. 10-second toggle in repo settings. Entrant-side, cosmetic.

*No BLOCKER or MAJOR findings. Round-1 regressions are resolved:* opening-hook subtitle gloss now corresponds (今日天氣…帶遮 ↔ "Thundery showers today — bring an umbrella…", frame at 0:03); the two-device landing affordance is live; the "I'm OK" label renders on one line (`box.css` `white-space: nowrap`); each spec has requirements + design + tasks; both design.md files present. `npm test` → 22/22 pass; `npm run build` → clean (12 routes).

---

## Entrant to-do (external, NOT scored as defects)
1. Upload `video/renders/video_2026-12-04_20-48-47.mp4` to YouTube (public/unlisted); confirm audio; paste URL into Devpost + SUBMISSION.md.
2. Publish `docs/BLOG_POST.md` (dev.to/Medium); paste URL.
3. Post `docs/SOCIAL_POST.md` (`#KiroweenHackathon26`); paste URL.
4. Fill student fields (LinkedIn, student email, year/degree, school) in the private Devpost field + SUBMISSION.md.
5. Confirm repo is public logged-out and toggle MIT to show in About.

---

## Verdict

**Prize-ready.** The product, repo and video are all in prize-winning shape — 23/25, strongest on Impact, Innovation and genuine Kiro depth, with a polished two-sided demo and a clean, matched-subtitle 2:40 film. The remaining engineering gaps are minor and honesty-level, not blocking.

**Single highest-leverage remaining fix:** correct the README "scheduler / plays at scheduled times" claim to match what the code actually does (MINOR-1) — it's the one place a strict judge could catch a claim the code doesn't back, and it's a two-line edit.
