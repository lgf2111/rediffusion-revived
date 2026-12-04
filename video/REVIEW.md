# REVIEW — Rediffusion Revived demo film

Storyline **A** ("The box that went quiet"), built to `SPEC.md`. 1920×1080, 30 fps, **160 s total (2:40)** — under the 3:00 hard cap and the 175 s soft cap.

## What was built

Ten sub-compositions, one per SPEC shot, in `compositions/`:

| # | File | Shot | Range | Hero move |
|---|------|------|-------|-----------|
| 1 | `s1-hook.html` | HOOK — 1960s flat, box alive, Ah Ma listening, Cantonese line | 0–14 | amber lamp warms up + 3% push-in |
| 2 | `s2-tension.html` | TENSION — "1979 … 静了下来 / went quiet", lamp dies, room cools | 14–26 | lamp death to cold grey, oxblood on 静/quiet |
| 3 | `s3-problem.html` | PROBLEM — same woman today, cold blue phone, dark dead box behind | 26–42 | cold phone vs dark box; she sets the phone down |
| 4 | `s4-return.html` | RETURN — old phone slides into a teak frame, screen ignites warm | 42–58 | screen ignites warm (hand-off to real footage) |
| 5 | `s5-news.html` | PROOF-NEWS — real `box.mp4` in a drawn teak frame + news clip | 58–82 | the real footage; drawn frame holds around it |
| 6 | `s6-family.html` | PROOF-FAMILY (climax) — real `two-phone.mp4`, green presence bar, message | 82–108 | green "listening now" lights, then the message |
| 7 | `s7-heart.html` | HEART — drawn 我好好 button, Ah Ma presses, red→green, family tick | 108–124 | red → green button + check |
| 8 | `s8-payoff.html` | PAYOFF — warm flat again, box alive, her language back | 124–140 | slow 3.5% push-in on the warm flat |
| 9 | `s9-kiro.html` | KIRO — real `.kiro/` tree + passing property tests as terminal cards | 140–152 | tests tick in, pass line pops |
| 10 | `s10-end.html` | END CARD — 丽的呼声 / REDIFFUSION REVIVED + repo URL, holds | 152–160 | wordmark lands, dead still |

**Real assets used, not redrawn:** `assets/video/box.mp4` (shot 5) and `assets/video/two-phone.mp4` (shot 6) as muted timed `<video>`; the three real Cantonese TTS clips (`news-weather.mp3`, `msg-wei-sunday.mp3`, `ok-confirm.mp3`) as separate timed `<audio>` on their own lane, each timed under its shot. Oswald loaded via `@font-face` from the bundled woff2; EB Garamond (bundled) for body/dialect; the system CJK stack for Chinese.

## Creative calls

- **Drawn flat / box / Ah Ma** are hand-built SVG, redrawn 12×/s with a jitter seeded by `Math.floor(t*12)` ("boil"), so lines are alive while still and every render is identical. The drawn box echoes the real app box (teak cabinet, cloth grille, brass knob lower-left, amber lamp, red I'm OK button lower-right) so the hand-off into real footage reads as the same object.
- **Ah Ma is a drawn persona** throughout — no real face anywhere (honours the user rule and SPEC BANNED list).
- The real footage (shots 5–6) is **slowed** (`data-playback-rate`) to fill its slot; `two-phone.mp4` is trimmed with `data-media-start="2.0"` to skip ~2 s of white app-loading frames at its head.
- The red→green **glow in shot 7 is the hero's meaning** (the state change), not decoration — the only place glow carries information. The warm lamp glow (shots 1, 8) is the one gradient SPEC allows.
- Shot 5's label was changed from "新闻 NEWS" to "今日广播 · ON AIR" because the real footage cycles the knob through News → Stories → Family; the captions are timed to the News segments (weather early, scam later) so the subtitle always matches what the audio says. The channel-cycling in the footage doubles as a demo of the one-knob feature.

## Storylines not built

B ("One knob, one button", pure product affection — undersells the human problem) and C ("Ah Ma's day 8am–7pm", three vignettes, hardest to keep under 3:00). A was chosen for its single spine (her language taken, then given back).

## Measured vs looked

- `npx hyperframes check --json`: **0 errors, 1 warning** (`timeline_track_too_dense` on `s9-kiro.html`, 4 timed elements — kept on purpose; splitting a one-shot cards scene into sub-comps would add noise for no gain).
- `npx hyperframes snapshot --review`: beat sheet, seams and phone sheet all **looked at**. Every QA frame in SPEC was snapshotted and confirmed to read as a finished poster (0:02 warm box; 0:20 lamp dead + oxblood quiet; 0:34 cold phone vs dark box; 0:50 screen ignites; 1:05 real box footage + Cantonese subtitle; 1:35 green listening-now + message; 1:55 red→green I'm OK; 2:30 Kiro cards; 2:38 end card holds).
- **Sound was measured, not heard** — see the delivery note after render (`npx hyperframes audio <mp4>`). No music bed (no licensed/CC0 source), as SPEC states: near-silence + the three real Cantonese clips carry the product beats. No UI sfx added (no CC0/self-made source on hand); this is the one place the film is quieter than SPEC's ideal.

## Weakest shot / what I'd change with more time

- **Shot 4 (return)** is the weakest: the phone slides *over* the drawn frame and the screen ignites, which reads as "phone becomes the box" but is a little literal; a true morph of the frame opening to receive the phone would sell it better.
- **Shot 7 heart**: Ah Ma's drawn arm is a simple two-segment line; the hand rests near the button rim rather than visibly pressing its face. Acceptable as a read, but a proper squash-on-contact would be stronger.
- The drawn Ah Ma is deliberately simple (flat 2px vector). With more time I'd add a blink and an idle breath for more life.
- Add soft UI sfx (knob click, chime, button thunk) if a CC0 source is sourced.

## Warnings kept on purpose

- `timeline_track_too_dense` (s9-kiro): 4 timed cards in one scene is intentional and readable.

## Contract compliance

All timed elements carry `class="clip"` + `data-start` + `data-duration`; each scene registers `window.__timelines["<id>"]`; no `Date.now`, unseeded random, timers, or network; the boil/draw and all state come from timeline time via a linear proxy tween's `onUpdate`; videos are `muted playsinline` with the real sound on separate timed `<audio>` (each with an `id`); asset paths are `assets/...` with no leading slash.
