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

// Authored play / pause glyphs. One consistent weight, drawn to fill the same
// optical box so the Listen control doesn't jump when it toggles. No emoji:
// the state must read instantly for an elderly user (senior-ux + craft floor).
function PlayGlyph() {
  return (
    <svg className="rb-listen-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.6 19 12 8 18.4Z" fill="currentColor" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}
function PauseGlyph() {
  return (
    <svg className="rb-listen-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" />
    </svg>
  );
}

export function RediffusionBox({ framed = false }: { framed?: boolean }) {
  const { channelIndex, nowPlaying, okFeedback, incoming, connecting, ready, checkedInAt, speaking, turnKnob, pressOk, listen } =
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
        </div>
        <div className="rb-dial" aria-live="polite">
          <div className="rb-dial-glass">
            <span className="rb-dial-label">
              {channel.zh} {channel.en}
            </span>
            <span className="rb-dial-ticks">
              {CHANNELS.map((c, i) => (
                <span key={c.id} className={"rb-tick" + (i === channelIndex ? " rb-tick--on" : "")} />
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* Woven cloth speaker grille dominates the upper cabinet. */}
      <div className="rb-grille">
        <div className="rb-grille-inner">
          <span className={"rb-lamp" + (incoming || connecting || !ready ? " rb-lamp--chime" : "")} aria-hidden="true" />
          <span className="rb-onair">
            {!ready ? "载入中 Loading…" : connecting ? "连接中 Connecting…" : incoming ? "叮咚 Message" : "播放中 On air"}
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
              <button
                type="button"
                className={"rb-listen" + (speaking ? " rb-listen--playing" : "")}
                onClick={listen}
                aria-pressed={speaking}
                aria-label={speaking ? "Pause. 暂停。" : "Listen again in Cantonese. 再听一次。"}
              >
                {speaking ? <PauseGlyph /> : <PlayGlyph />}
                <span className="rb-listen-text">{speaking ? "暂停 Pause" : "听 Listen"}</span>
              </button>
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
    </div>
  );
}
