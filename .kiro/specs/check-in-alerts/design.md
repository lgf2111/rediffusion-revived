# Check-in Alerts — Design

## Pure logic (all under `src/lib/checkin/`, property-tested)
- `status.ts` — the only place deadline logic lives, so it can be exhaustively property-tested apart from any UI or network.
  - `checkInStatus(lastCheckIn: Date | null, now: Date, deadline: {hour, minute}): "ok" | "waiting" | "missed"`
    - `ok` — a check-in exists for *today* (same local day as `now`).
    - `waiting` — no check-in today and `now` is before today's deadline.
    - `missed` — no check-in today and `now` is at/after today's deadline.
  - Pure function of its inputs: no `Date.now()` inside, the caller passes `now`. This is what makes the property tests deterministic.

## Properties (`status.property.test.ts`, fast-check)
- The deadline is never in the past relative to the day it belongs to (a computed deadline for `now` is on the same local day).
- A check-in at any time today ⇒ `ok`, regardless of the deadline.
- No check-in today ⇒ exactly `waiting` before the deadline and `missed` at/after it (boundary is exact: deadline minute flips it).
- Idempotent/monotonic: once `ok` for a day, re-evaluating earlier in that day stays `ok`.

## Storage + route
- `src/lib/store/store.ts` holds `lastCheckIn` per pairing (in-memory demo store; a hosted KV slots behind the same interface).
- `src/app/api/checkin/route.ts`: `POST { pairingId }` records `now`; `GET ?pairingId=` returns `{ status, at }` computed via `status.ts`.
- The box's 我好好 / I'm OK button POSTs; the family view polls the GET and renders the status.

## Resilience
- A failed check-in POST never blocks the box UI: it shows the optimistic "已报平安" locally and reconciles with the server time on success; on failure it keeps the local time (demo never looks broken).
- `status.ts` treats a null `lastCheckIn` as "never checked in" → `waiting`/`missed` by the deadline, never throws.

## Why the logic is isolated
Deadline maths is the one place a bug would silently fail an elderly user's safety signal, so it is a pure function with property tests, not inlined in a component.
