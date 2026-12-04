# Check-in Alerts — Requirements

## Introduction
Each day the listener presses the big "I'm OK" (我好好) button. If they haven't by a daily deadline, the family is alerted. This is the safety feature for seniors living alone.

## Glossary
- **Check-in**: `{ pairingId, at: ISO }` recorded when the listener presses the button.
- **Deadline**: a local time-of-day (e.g. 11:00) by which a check-in is expected.
- **Status**: `ok` (checked in today), `waiting` (before deadline, not yet in), `missed` (past deadline, no check-in today).

## Requirements

### R1 — Record a check-in
- WHEN the listener presses "I'm OK", THE SYSTEM SHALL record a check-in with the current timestamp for that pairing.
- Pressing again the same day SHALL keep the status `ok` (idempotent for the day).

### R2 — Derive status from check-in + deadline + now
- THE SYSTEM SHALL compute status purely from (last check-in, deadline, now):
  - `ok` if there is a check-in dated today (listener's local day).
  - `waiting` if no check-in today AND now is at/before today's deadline.
  - `missed` if no check-in today AND now is after today's deadline.
- THE SYSTEM SHALL treat "today" by the listener's local calendar day, not UTC.

### R3 — Alert exactly once per missed day
- WHEN status becomes `missed`, THE SYSTEM SHALL mark the family as alerted for that day.
- THE SYSTEM SHALL NOT alert more than once for the same missed day, and SHALL NOT alert when status is `ok` or `waiting`.

### R4 — Surfaces
- The family screen SHALL show the current status and, if checked in, the time ("Ah Ma pressed I'm OK at 9:14am").
