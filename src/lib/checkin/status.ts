export type CheckInStatus = "ok" | "waiting" | "missed";

export interface DeadlineTime {
  hour: number; // 0-23, listener-local
  minute: number; // 0-59
}

/** Local calendar day key (YYYY-MM-DD) for a Date, in the given tz offset minutes. */
export function localDayKey(d: Date): string {
  // Uses the host local day. For the demo the server and listener share a tz.
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Today's deadline as a Date, relative to `now`'s local day. */
export function deadlineOn(now: Date, deadline: DeadlineTime): Date {
  const d = new Date(now);
  d.setHours(deadline.hour, deadline.minute, 0, 0);
  return d;
}

/**
 * Pure status function. Given the last check-in (or null), the deadline, and
 * the current time, return the listener's status for today.
 */
export function checkInStatus(
  lastCheckIn: Date | null,
  deadline: DeadlineTime,
  now: Date,
): CheckInStatus {
  if (lastCheckIn && localDayKey(lastCheckIn) === localDayKey(now)) {
    return "ok";
  }
  return now.getTime() > deadlineOn(now, deadline).getTime() ? "missed" : "waiting";
}

/**
 * Should the family be alerted right now, given what we've already alerted for?
 * Returns the new "alertedForDay" marker if an alert should fire, else null.
 */
export function shouldAlert(
  status: CheckInStatus,
  now: Date,
  alertedForDay: string | null,
): string | null {
  if (status !== "missed") return null;
  const today = localDayKey(now);
  if (alertedForDay === today) return null; // already alerted today
  return today;
}
