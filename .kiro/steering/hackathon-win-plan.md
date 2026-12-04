---
inclusion: always
---

# Mission: win a prize at Kiroween 2026

Every decision in this repo serves one outcome: **win a prize at Kiroween 2026** (Devpost: https://kiroween.devpost.com).
When in doubt, pick the option that scores higher on the judging criteria below.

## Hard facts

- **Deadline: Dec 4, 2026, 2:00 PM PT = Dec 5, 2026, 06:00 Singapore time.** No extensions, no edits after. Target submit by 05:15 SGT.
- Entrant: solo student in Singapore (eligible). Targets in order: Best Resurrection ($5k), **Best Student Project: Resurrection** ($1.5k + Kiro Pro Max), Best Demo ($1k), Bonus Blog Prize, Social Blitz. Overall 1st–3rd is the stretch.
- Category: **Resurrection**. Product: **Rediffusion Revived**, Singapore's 1949–2012 cable radio box brought back as an AI radio that speaks dialect (Cantonese/Hokkien) to elderly listeners.
- Only one prize from Overall/Category, but any number of bonus prizes.

## Judging (Stage 2, five criteria, 20% each)

1. **Potential Impact**: a real problem for a real audience (dialect-speaking seniors cut off since the 1979 Speak Mandarin Campaign; super-aged Singapore; seniors living alone).
2. **Technological Implementation**: deep, varied, *genuine* use of Kiro. See the Kiro checklist below.
3. **Design**: a complete, polished product experience, not a proof of concept.
4. **Innovation/Idea**: novel. Uses public resources such as MERaLiON Hokkien TTS (Singapore, Hugging Face) and NLB/Roots heritage sources.
5. **Presentation**: under-3-minute YouTube video showing it working end to end on the real device (old Samsung phone in a "Rediffusion box" frame); clear problem, audience, why it matters.

Stage 1 is pass/fail: fits the theme and uses Kiro. Insufficient Kiro use = disqualification.

## Submission checklist (all required)

- [ ] Public **GitHub** repo (not GitLab/Bitbucket) with an **MIT LICENSE** visible in the About section
- [ ] `/.kiro` directory at the repo root with specs, hooks, steering. **Never add `.kiro` to `.gitignore`.**
- [ ] Working app URL (deployed). Judges' login steps go in the private Devpost field. Prefer **no login, with a demo mode**.
- [ ] Text description of features
- [ ] Demo video < 3 min, public on YouTube, shows the real device, no copyrighted music or trademarks without permission
- [ ] Kiro write-up (source: `docs/KIRO_USAGE.md`)
- [ ] Student details: LinkedIn, student email, year/degree, school
- [ ] Blog post (published before the deadline, says it was written for Kiroween 2026) + URL
- [ ] Social post starting with `#KiroweenHackathon26`, in the entrant's own words + URL
- [ ] Disclose any pre-existing code or templates used

## Kiro usage checklist (make each one genuine and log it)

Every Kiro feature must solve a real problem in this build. **After any meaningful work, append an entry to `docs/KIRO_USAGE.md`**: what feature, what it did, what it caught or saved, with file paths and evidence (commit hash, screenshot, test output).

- [ ] **Vibe coding** for the mockup, then **spec-driven** for the MVP. Record the comparison honestly.
- [ ] **Specs** (EARS requirements, design, tasks): `box-player`, `family-pairing`, `broadcast-pipeline`, `check-in-alerts`
- [ ] **Steering**: always-on (this file, product, tech, structure) + fileMatch (`senior-ux.md`, `dialect-voice.md`)
- [ ] **Hooks**: typecheck/lint on save, tests after spec task, secret-blocking PreToolUse, usage-log update on Stop, senior-UX review on box component save
- [ ] **Property-based testing** (fast-check): scheduler, check-in deadline logic, pairing codes
- [ ] **MCP**: Playwright screenshots, custom `rediffusion` MCP server (`rewrite_in_dialect`, `synthesize_voice`)
- [ ] **Custom agents**: senior-UX reviewer, dialect editor
- [ ] **Device testing** on the real Samsung via adb
- [ ] **Kiro powers**: only claim ones actually used
- [ ] Stretch: **Kiro Crew** app (scheduled morning-broadcast producer) for the Best Kiro Crew App bonus

## Working rules

- Commit after every completed task with a clear message. The history proves the project was built during the Submission Period and shows the process.
- Secrets live only in `.env.local` (gitignored). Never commit keys.
- Protect the time budget: must-haves first, stretch goals only when ahead of schedule. If a risky item (e.g. live Hokkien TTS) isn't working within its time box, use the fallback.
