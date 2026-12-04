# SPEC — Rediffusion Revived demo film (Kiroween 2026)

GOAL: a stranger finishes feeling that a dialect-speaking grandmother who was cut
off from her own language has it back, through a product they clearly understand,
and that it was built seriously with Kiro. One sentence: "her language, taken by
history, given back by this box."

OUTPUT: HyperFrames, 1920x1080, 30 fps.
TIME: ~160 s total (hard cap 175 s, must stay < 3:00). No music bed (no licensed/
CC0 source) — near-silence + room tone + the real Cantonese clips + UI sfx.
STORYLINE: A from STORYLINES.md ("The box that went quiet"). Single spine:
box alive → 1979 dialect silenced, box dark → Ah Ma today, isolated by apps →
the box returns as the real app (knob→news, message→dialect, presence+I'm OK) →
super-aged SG payoff → built with Kiro → end card.

LOOK (from the real Rediffusion box, NOT the default cream-serif deck look):
- ground: teak #4a250f with a subtle vertical wood-grain streak noise at 10%
  opacity; NOT a flat void, NOT cream paper.
- ink (cream text): #fbf0d8. accent (brass): #e6c572 — used for one focus per
  shot (the lit dial, a title word). alarm accent (oxblood): #b4241c — only the
  I'm OK button and the "dialect goes silent" tension beat.
- display face: Oswald (bundled woff2 in assets/fonts), 600 weight, titles at
  ~120px (11% of 1080), tracking -1%. body/Chinese: EB Garamond or the bundled
  serif for warmth; Chinese UI text uses the system CJK stack already in the app.
- medium: flat-vector illustration, 2px cream/teak strokes, no gradients except
  the warm lamp glow (radial brass at 45% max). Hand-drawn life: redraw outlines
  ~12x/sec with a jitter seeded by Math.floor(t*12) so lines "boil" while still.
- light/depth: warm key from upper-left; drop shadows offset 0 4px, blur 18px,
  opacity 0.4; grain 4%; vignette 8%.

OBJECTS the viewer must recognise without a label:
- the Rediffusion box: a horizontal teak cabinet, cloth grille, a single brass
  knob, an amber lamp. (Match the real app box; see docs/screenshots.)
- 1960s HDB flat: a rattan stool, a window with louvre shutters, warm lamp.
- Ah Ma: a DRAWN persona (user rule: never a real face) — silver bun, cheongsam-
  ish blouse, kind round face. Same woman young(ish) in the 1960s beat and old
  today; sitting posture, one hand near the box.
- today's isolation: a cold blue-white phone screen with tiny English app text
  she can't read (contrast the warm box).
- the real app: use the recorded footage, not a redraw —
  assets/video/box.mp4 (box: on air, knob, power, I'm OK) and
  assets/video/two-phone.mp4 (family view: "Ah Ma is listening now" + message).

MOTION (named curves):
- enter: power2.out over 12f. move/camera: power2.inOut over 18-24f (slow push-
  ins only, 3-6% scale — matches user's "very slight push-in, no shutter/flash").
- exit: power1.in over 10f. No element keeps drifting after it lands.
- character takes: anticipation→squash→new pose→settle; head leads, hand follows.
- cuts are straight cuts; NO flashes, shutters, whip-pans (user rule).

SHOTS (one line each; ~160s; fill >=40% of frame; one hero move each):
1. 0-14s  HOOK. 1960s flat, box on the stool, grille glowing amber, a real
   Cantonese news line already playing (subtitle under it). Ah Ma listens, slight
   smile. Hero: lamp warms up + 3% push-in. Hands to shot 2 on the last word.
2. 14-26s TENSION. Title card over the flat: "1979 — 讲方言的声音静了下来 / The
   dialect voices went quiet." The box's amber lamp fades to cold grey; room
   desaturates. Hero: lamp death. Oxblood accent on "静" / "quiet".
3. 26-42s PROBLEM. Same woman, today, older, alone. A cold phone glows blue-white
   with English app text; she squints, sets it down. Hero: the cold phone vs the
   dark box behind her. Subtitle: "Today her news lives in apps she can't use."
4. 42-58s RETURN. The old phone slides into a Rediffusion frame on the shelf; the
   screen lights up as the box UI (hand-off into real footage). Hero: screen
   ignites warm. Subtitle: "Rediffusion Revived turns any old phone into the box."
5. 58-82s PROOF-NEWS. assets/video/box.mp4: knob to 新闻, "On air", now-playing
   今日有雷雨. Play real Cantonese news clip (news-weather.mp3) with EN subtitle.
   Hero: the footage; drawn frame holds around it.
6. 82-108s PROOF-FAMILY. assets/video/two-phone.mp4: the family phone shows
   "阿嫲正在听收音机 · Ah Ma is listening now", grandchild types a message, box
   speaks it. Play msg-wei-sunday.mp3 with EN + dialect subtitle. Hero: the green
   presence bar lighting, then the message. This is the emotional climax.
7. 108-124s HEART. The big red 我好好 / I'm OK button; Ah Ma presses it (drawn
   hand), it glows green 已报平安; family phone shows the tick. Play ok-confirm.mp3.
   Hero: red→green. Subtitle: "Every morning, one button tells the family she's OK."
8. 124-140s PAYOFF/WHY. A quiet line over the warm flat: super-aged Singapore,
   seniors living alone, her language back on the shelf. Subtitle carries it.
9. 140-152s KIRO. The .kiro/ tree (specs, hooks, steering) + a line of passing
   property tests, drawn as clean terminal-ish cards on teak (NOT a KPI grid).
   Subtitle: "Built with Kiro — spec-driven, agent hooks, steering, property tests."
10. 152-160s END CARD. 丽的呼声 Rediffusion Revived wordmark (brass on teak) +
    repo/live URL. Hold the last frame. No logo-in-corner, no drift.

SUBTITLES: English throughout (judges won't follow dialect), >=32px, cream on a
teak-shadow plate inside the 80% title-safe box, held 0.5s + 0.3s/word. When a
Cantonese clip plays, show BOTH the dialect line and its English.

BANNED (beyond the skill defaults): black/navy void ground; cream-paper +
serif-deck look; glow/orbs/particles as decoration; purple/blue gradients; glass
cards; everything centred + fading in together; shutter/flash/whip transitions
(user rule); real human faces (user rule — Ah Ma is drawn); logo docked in a
corner; KPI grids; text that moves while being read.

QA (frames to check): 0:02 warm box alive + subtitle; 0:20 lamp dead + oxblood
"quiet"; 0:34 cold phone vs dark box; 0:50 screen ignites; 1:05 real box footage
+ Cantonese subtitle; 1:35 green "listening now" + message; 1:55 red→green I'm OK;
2:30 Kiro cards; 2:38 end card holds. Each must read as a finished poster.
