import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { checkInStatus, shouldAlert, deadlineOn, DeadlineTime } from "./status";

const deadlineArb: fc.Arbitrary<DeadlineTime> = fc.record({
  hour: fc.integer({ min: 0, max: 23 }),
  minute: fc.integer({ min: 0, max: 59 }),
});
// Dates within a plausible range, millisecond precision.
const dateArb = fc.date({ min: new Date("2026-01-01"), max: new Date("2027-12-31") });

describe("checkInStatus (property-based)", () => {
  it("is 'ok' whenever a check-in happened on the same local day as now", () => {
    fc.assert(
      fc.property(dateArb, deadlineArb, (now, deadline) => {
        // a check-in at the same instant is always same-day
        expect(checkInStatus(now, deadline, now)).toBe("ok");
      }),
    );
  });

  it("with no check-in, status flips exactly at the deadline (waiting before/at, missed after)", () => {
    fc.assert(
      fc.property(dateArb, deadlineArb, (now, deadline) => {
        const dl = deadlineOn(now, deadline);
        const status = checkInStatus(null, deadline, now);
        if (now.getTime() > dl.getTime()) {
          expect(status).toBe("missed");
        } else {
          expect(status).toBe("waiting");
        }
      }),
    );
  });

  it("never returns 'ok' when there is no check-in", () => {
    fc.assert(
      fc.property(dateArb, deadlineArb, (now, deadline) => {
        expect(checkInStatus(null, deadline, now)).not.toBe("ok");
      }),
    );
  });
});

describe("shouldAlert (property-based)", () => {
  it("only ever fires for 'missed', and never twice for the same day", () => {
    fc.assert(
      fc.property(
        fc.constantFrom("ok", "waiting", "missed") as fc.Arbitrary<
          "ok" | "waiting" | "missed"
        >,
        dateArb,
        (status, now) => {
          const first = shouldAlert(status, now, null);
          if (status !== "missed") {
            expect(first).toBeNull();
          } else {
            expect(first).not.toBeNull();
            // already alerted for this day -> no repeat
            expect(shouldAlert(status, now, first)).toBeNull();
          }
        },
      ),
    );
  });
});
