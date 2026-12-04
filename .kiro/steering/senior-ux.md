---
inclusion: fileMatch
fileMatchPattern: "src/components/box/**"
---

# Senior UX rules for the box (listener device)

The listener is elderly, dialect-first and may have poor eyesight, tremors or mild cognitive decline.

- **No menus, no settings, no text input, no login, no scrolling, no swipe-only gestures.**
- At most **two controls**: the channel knob and the big "I'm OK" button. Every other change happens on the family device.
- Tap targets ≥ 72px; the main button ≥ 160px. Text ≥ 32px, labels bilingual (Chinese characters + English), high contrast (WCAG AAA where possible).
- Every action gives **sound and visual** feedback (click, glow, voice confirmation in dialect).
- Nothing can be "broken" by a wrong tap: no destructive actions, no dead ends, auto-return to the playing state.
- Respect `prefers-reduced-motion`. Avoid flashing.
- The look is a warm 1960s brown Rediffusion speaker box (wood grain, cloth grille, brass knob), not a phone app.
