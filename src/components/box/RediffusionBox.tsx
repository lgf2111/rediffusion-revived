"use client";

// The listener's box. Two controls only: the channel knob and the I'm OK
// button (senior-ux.md). Styled with plain CSS (box.css) so the server-rendered
// HTML still looks right on the Chrome 55 box phone, where client JS may not run.
//
// Layout is LANDSCAPE: a horizontal mid-century cabinet, like the real
// 1949–2012 Rediffusion wall/shelf set (a wooden box with a single knob).
// Grille + brand across the top; dial, now-playing, knob and the big I'm OK
// button in a horizontal control deck along the bottom.

import { useRef } from "react";
import { CHANNELS } from "@/lib/mock/data";
import { useDemo } from "@/components/demo/DemoStore";
import "./box.css";

const KNOB_ANGLES = [-50, 0, 50];

export function RediffusionBox({ framed = false }: { framed?: boolean }) {
  const { channelIndex, nowPlaying, okFeedback, incoming, connecting, ready, checkedInAt, started, unheard, powerOn, turnKnob, pressOk, start, togglePower } =
    useDemo();
  const channel = CHANNELS[channelIndex];
  const drag = useRef<{ startAngle: number; moved: boolean } | null>(null);
  const knobRef = useRef<HTMLButtonElement>(null);

  function angleOf(e: React.PointerEvent) {
    const el = knobRef.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  }

  function onPointerDown(e: React.PointerEvent) {
    drag.current = { startAngle: angleOf(e), moved: false };
    knobRef.current?.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    let delta = angleOf(e) - d.startAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (Math.abs(delta) > 35) {
      turnKnob(delta > 0 ? 1 : -1);
      d.startAngle = angleOf(e);
      d.moved = true;
    }
  }

  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved) turnKnob(1);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      turnKnob(-1);
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      turnKnob(1);
    }
  }

  return (
    <div className={"rb-box" + (framed ? " rb-box--framed" : "") + (okFeedback ? " rb-box--ok" : "")}>
      {/* Top band: brand plate (left) + lit channel dial window (right). */}
      <div className="rb-top">
        <div className="rb-plate">
          <span className="rb-plate-text">REDIFFUSION</span>
          <span className="rb-plate-zh">丽的呼声</span>
          {started ? (
            <button
              type="button"
              className={"rb-power" + (powerOn ? " rb-power--on" : "")}
              onClick={togglePower}
              aria-pressed={powerOn}
              aria-label={powerOn ? "Power. Turn the radio off. 熄收音机。" : "Power. Turn the radio on. 开收音机。"}
            >
              <svg className="rb-power-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none">
                <path d="M12 3.5V11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M6.6 6.8a7.5 7.5 0 1 0 10.8 0" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          ) : null}
        </div>
        <div className="rb-dial" aria-live="polite">
          <div className="rb-dial-glass">
            <span className="rb-dial-label">
              {channel.zh} {channel.en}
            </span>
            <span className="rb-dial-ticks">
              {CHANNELS.map((c, i) => (
                <span
                  key={c.id}
                  className={
                    "rb-tick" +
                    (i === channelIndex ? " rb-tick--on" : "") +
                    (c.id === "family" && started && unheard > 0 && channel.id !== "family" ? " rb-tick--alert" : "")
                  }
                />
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* Woven cloth speaker grille dominates the upper cabinet. */}
      <div className="rb-grille">
        <div className="rb-grille-inner">
          <span
            className={"rb-lamp" + (powerOn && (incoming || connecting || !ready || (started && unheard > 0 && channel.id !== "family")) ? " rb-lamp--chime" : "") + (!powerOn ? " rb-lamp--off" : "")}
            aria-hidden="true"
          />
          <span className="rb-onair">
            {!ready
              ? "载入中 Loading…"
              : !started
              ? "按一下 Tap to start"
              : !powerOn
              ? "已熄 Off"
              : connecting
              ? "连接中 Connecting…"
              : unheard > 0 && channel.id !== "family"
              ? "叮咚 家人有新留言 · 转去「家人」"
              : incoming
              ? "叮咚 Message"
              : "播放中 On air"}
          </span>
        </div>
      </div>

      {/* Control deck, horizontal: knob (left) · now-playing + Listen (center) · I'm OK (right). */}
      <div className="rb-deck">
        <div className="rb-knob-wrap">
          <button
            ref={knobRef}
            type="button"
            className="rb-knob"
            aria-label={"Channel knob. Now " + channel.en + ". Tap or turn to change."}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={onKeyDown}
          >
            <span
              className="rb-knob-face"
              style={{ transform: "rotate(" + KNOB_ANGLES[channelIndex] + "deg)" }}
            >
              <span className="rb-knob-pointer" />
            </span>
          </button>
        </div>

        <div className={"rb-now" + (okFeedback ? " rb-now--ok" : "")} aria-live="polite">
          {okFeedback ? (
            <>
              <span className="rb-now-zh">已报平安</span>
              <span className="rb-now-en">Family told you&apos;re OK</span>
            </>
          ) : !ready ? (
            <>
              <span className="rb-now-zh">载入中…</span>
              <span className="rb-now-en">Loading…</span>
            </>
          ) : (
            <>
              <span className="rb-now-zh">{nowPlaying.titleZh}</span>
              <span className="rb-now-en">{nowPlaying.titleEn}</span>
            </>
          )}
        </div>

        <button
          type="button"
          className={"rb-ok" + (okFeedback ? " rb-ok--lit" : "") + (checkedInAt ? " rb-ok--done" : "")}
          onClick={pressOk}
          aria-label="I'm OK. Tell my family I'm fine today."
        >
          <span className="rb-ok-zh">我好好</span>
          <span className="rb-ok-en">I&apos;m OK</span>
        </button>
      </div>

      {/* One unlock tap. Real Rediffusion played on its own; browsers need a
          single gesture to allow sound, so the whole box is the start control
          until it's playing. Big, bilingual, no dead end (senior-ux.md). */}
      {ready && !started ? (
        <button type="button" className="rb-start" onClick={start} aria-label="Tap to start. 按一下开始。">
          <span className="rb-start-zh">按一下开始</span>
          <span className="rb-start-en">Tap to start</span>
        </button>
      ) : null}
    </div>
  );
}
