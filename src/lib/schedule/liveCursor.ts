// Treat a channel's clips as one continuous programme loop on a wall-clock
// timeline, so tuning in joins the station mid-broadcast (like real radio)
// instead of restarting from clip 0. Pure + deterministic for a given `nowMs`,
// so it is property-testable.

export interface CursorClip {
  /** Spoken length in seconds. Must be > 0 to air. */
  seconds?: number;
}

export interface LiveCursor {
  /** Index of the clip currently on air. */
  index: number;
  /** Seconds already elapsed into that clip (0 ≤ offset < clip.seconds). */
  offset: number;
}

/**
 * Where a looping channel is "right now". The loop length is the sum of all
 * clip durations; position is `nowMs` modulo that loop, walked clip by clip.
 *
 * Falls back to `{ index: 0, offset: 0 }` when no clip has a positive duration
 * (e.g. family messages carry no `seconds`), so callers can treat every channel
 * uniformly and just play from the start.
 */
export function liveCursor(clips: readonly CursorClip[], nowMs: number): LiveCursor {
  const durations = clips.map((c) => (c.seconds && c.seconds > 0 ? c.seconds : 0));
  const total = durations.reduce((a, b) => a + b, 0);
  if (total <= 0) return { index: 0, offset: 0 };

  // Non-negative position within one loop, in seconds.
  let pos = (Math.floor(nowMs / 1000) % total + total) % total;
  for (let i = 0; i < durations.length; i++) {
    if (durations[i] <= 0) continue; // skip zero-length clips entirely
    if (pos < durations[i]) return { index: i, offset: pos };
    pos -= durations[i];
  }
  // Rounding guard: land on the last clip with a positive duration.
  for (let i = durations.length - 1; i >= 0; i--) {
    if (durations[i] > 0) return { index: i, offset: 0 };
  }
  return { index: 0, offset: 0 };
}
