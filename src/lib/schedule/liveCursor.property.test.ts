import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { liveCursor, type CursorClip } from "./liveCursor";

const clips = fc.array(
  fc.record({ seconds: fc.integer({ min: 1, max: 120 }) }),
  { minLength: 1, maxLength: 8 },
);
const nowMs = fc.integer({ min: 0, max: 10_000_000_000 });

describe("liveCursor", () => {
  it("always lands on a real clip at a valid offset inside it", () => {
    fc.assert(
      fc.property(clips, nowMs, (cs, t) => {
        const { index, offset } = liveCursor(cs, t);
        expect(index).toBeGreaterThanOrEqual(0);
        expect(index).toBeLessThan(cs.length);
        expect(offset).toBeGreaterThanOrEqual(0);
        expect(offset).toBeLessThan(cs[index].seconds!);
      }),
    );
  });

  it("is periodic with the loop length (same position one loop later)", () => {
    fc.assert(
      fc.property(clips, nowMs, (cs, t) => {
        const total = cs.reduce((a, c) => a + (c.seconds ?? 0), 0);
        const a = liveCursor(cs, t);
        const b = liveCursor(cs, t + total * 1000);
        expect(b).toEqual(a);
      }),
    );
  });

  it("advances by whole seconds within a single clip", () => {
    // One long clip: offset should equal elapsed whole seconds.
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 999 }), (sec) => {
        const cs: CursorClip[] = [{ seconds: 1000 }];
        expect(liveCursor(cs, sec * 1000)).toEqual({ index: 0, offset: sec });
      }),
    );
  });

  it("falls back to the start when no clip has a duration", () => {
    expect(liveCursor([{}, {}], 123456)).toEqual({ index: 0, offset: 0 });
    expect(liveCursor([], 123456)).toEqual({ index: 0, offset: 0 });
  });

  it("skips zero-length clips but can still land on later ones", () => {
    const cs: CursorClip[] = [{ seconds: 0 }, { seconds: 10 }];
    // Any time lands only on index 1, since index 0 has no air time.
    fc.assert(
      fc.property(nowMs, (t) => {
        expect(liveCursor(cs, t).index).toBe(1);
      }),
    );
  });
});
