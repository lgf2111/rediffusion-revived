# How Kiro was used to build Rediffusion Revived

A running log, written during the build. It is the source for the Devpost "How Kiro was used" write-up, the blog post and the demo video script. Newest entries at the bottom.

Kiro surfaces used: **Kiro (agentic IDE harness)**. More will be added as they are used.

---

## 2026-12-04 15:00 SGT · Steering as project memory

**Feature:** Steering (always-on + fileMatch)

**What:** Before writing any code, we captured the hackathon goal, judging criteria, deadline and submission checklist in `.kiro/steering/hackathon-win-plan.md` (always included). Every later Kiro turn sees what "done" means and how the work is judged. Added `product.md`, `tech.md` and `structure.md` (always on), plus two conditional files:
- `senior-ux.md` loads only when editing `src/components/box/**`. It enforces rules for elderly listeners: no menus, at most two controls, ≥72px targets, ≥32px bilingual text.
- `dialect-voice.md` loads only when editing `src/lib/broadcast/**`. It sets the Rediffusion storyteller tone, length limits and a rule against inventing facts in health/weather advisories.

**Why it matters:** The box UI and the dialect prompts each have strict, domain-specific rules. Loading them only for matching files keeps every other turn's context lean.

## 2026-12-04 15:05 SGT · Hooks for guardrails and memory

**Feature:** Agent hooks

**What:** Created hooks in `.kiro/hooks/`:
- `block-secrets` (PreToolUse on file writes) runs `scripts/hooks/block-secrets.mjs` and blocks any write containing an OpenAI/Anthropic/Google/GitHub/AWS/Hugging Face key or a private key. Secrets may only go in `.env.local`.
- `typecheck-on-save` (PostFileSave, `.ts/.tsx`) runs the TypeScript compiler so type errors surface immediately.
- `tests-after-task` (PostTaskExec) runs the Vitest suite, including the fast-check property tests, after each spec task.
- `senior-ux-review` (PostFileSave, `src/components/box/**`) asks Kiro to review the saved box component against `senior-ux.md`.
- `kiro-usage-log` (Stop) reminds Kiro to append an entry to this file after meaningful work, so the write-up is captured as we go.

**Verified:** piped a fake OpenAI-style key into `scripts/hooks/block-secrets.mjs` → exit 2 with "Blocked: … (OpenAI key)". Clean content → exit 0. The same key going into `.env.local` → exit 0 (allowed).

## 2026-12-04 15:05 SGT · Device testing on the real box hardware

**Feature:** Kiro running shell tools against the real device via `adb`

**What:** Kiro installed Android platform tools and inspected the actual "box" phone: Samsung Galaxy J1 Ace (SM-J111F), **Android 5.1.1**, security patch 2017-08-01, 1 GB RAM, 32-bit ARM, **Chrome 55** (Google's last Chrome for Lollipop is M95). Kiro opened test pages on the phone and took screenshots:
- `https://vercel.com` and `https://pages.github.com` → `NET::ERR_CERT_AUTHORITY_INVALID`. Kiro checked the certificate chains from the Mac: both chain to **ISRG Root X1**, which Android 5's trust store doesn't have.
- Google sign-in hangs on "Checking info…" (Google sites chain to the old GlobalSign root, so this is Google ending Lollipop support, not TLS).

**What it caught:** a modern Next.js build hosted on Vercel would **not load at all** on the exact device we planned to film. Discovered at hour 0.5 instead of at 3am. It changed the architecture: the box screen needs a legacy-compatible build (ES5, flexbox, no Wake Lock assumption, server-side audio rather than on-device speech), plus either a trusted root installed on the phone or serving over USB with `adb reverse`.
