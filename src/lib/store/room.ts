// Shared room state for the two-phone demo: family messages queued for the box,
// and the box's presence (is Ah Ma listening right now?). Persisted in Vercel
// Blob so both phones see the same state across serverless instances. Falls
// back to an in-memory map when BLOB_READ_WRITE_TOKEN is absent (local dev /
// tests), which is enough for a single process.
//
// One JSON blob per room at rooms/<room>.json. Rooms are tiny and low-traffic
// (a demo), so read-modify-write is fine; last write wins. shortcut: no
// optimistic locking — two near-simultaneous sends could drop one message;
// upgrade to a KV with atomic ops if this ever leaves demo use.

import { put, head, list } from "@vercel/blob";
import type { Channel, Dialect } from "@/lib/broadcast/types";

/** A queued family message, in the API's backend broadcast shape (+ seq/at). */
export interface RoomMessage {
  id: string;
  channel: Channel;
  dialect: Dialect;
  scriptChinese: string;
  scriptEnglish: string;
  /** Monotonic id so the box only plays messages newer than it has seen.
   *  Derived from the message's creation time (ms) so it needs no shared
   *  counter — each message is its own immutable blob (no overwrite race). */
  seq: number;
  at: string;
}

/** A box is "listening" if it pinged within this window. */
export const PRESENCE_WINDOW_MS = 30_000;

function hasBlob(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

// Dev/test fallback (single process): messages per room + last presence ping.
const memMsgs = new Map<string, RoomMessage[]>();
const memPresence = new Map<string, number>();

/** Allow only simple room ids so they're safe in a blob path. */
export function safeRoom(raw: string | null | undefined): string {
  const r = (raw ?? "demo").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
  return r || "demo";
}

export type NewMessage = Omit<RoomMessage, "seq" | "at">;

// Each message is written as its own immutable blob under rooms/<room>/msgs/.
// Append-only means no read-modify-write race and no stale-overwrite: list()
// returns the authoritative set. seq = creation time in ms (unique enough for a
// demo; a random suffix in the key guards against same-ms collisions).
function msgPrefix(room: string): string {
  return `rooms/${room}/msgs/`;
}

/** Family sends a message into the room; returns the stored message with seq. */
export async function addMessage(room: string, msg: NewMessage): Promise<RoomMessage> {
  const seq = Date.now();
  const stored: RoomMessage = { ...msg, seq, at: new Date(seq).toISOString() };
  if (!hasBlob()) {
    const arr = memMsgs.get(room) ?? [];
    arr.push(stored);
    memMsgs.set(room, arr);
    return stored;
  }
  const rand = Math.random().toString(36).slice(2, 8);
  await put(msgPrefix(room) + seq + "-" + rand + ".json", JSON.stringify(stored), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  return stored;
}

/** Box pulls messages newer than `sinceSeq`. */
export async function messagesSince(room: string, sinceSeq: number): Promise<RoomMessage[]> {
  if (!hasBlob()) {
    return (memMsgs.get(room) ?? []).filter((m) => m.seq > sinceSeq);
  }
  const { blobs } = await list({ prefix: msgPrefix(room), limit: 100 });
  const fresh = blobs.filter((b) => {
    // Key is <prefix><seq>-<rand>.json; cheap seq parse to skip old fetches.
    const name = b.pathname.slice(msgPrefix(room).length);
    const seq = Number(name.split("-")[0]);
    return Number.isFinite(seq) && seq > sinceSeq;
  });
  const msgs = await Promise.all(
    fresh.map((b) =>
      fetch(b.url + "?t=" + Date.now(), { cache: "no-store" })
        .then((r) => (r.ok ? (r.json() as Promise<RoomMessage>) : null))
        .catch(() => null),
    ),
  );
  return msgs.filter((m): m is RoomMessage => !!m).sort((a, b) => a.seq - b.seq);
}

// Presence is a single tiny blob holding the box's last heartbeat. A few
// seconds of read staleness is fine for a heartbeat (window is 30s).
function presenceKey(room: string): string {
  return `rooms/${room}/presence.json`;
}

/** Box heartbeat while listening. */
export async function pingBox(room: string): Promise<void> {
  const now = Date.now();
  if (!hasBlob()) {
    memPresence.set(room, now);
    return;
  }
  await put(presenceKey(room), JSON.stringify({ boxLastSeen: now }), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

export interface Presence {
  listening: boolean;
  lastSeen: number; // epoch ms, 0 if never
}

/** Family reads whether the box is currently listening. */
export async function getPresence(room: string): Promise<Presence> {
  let lastSeen = 0;
  if (!hasBlob()) {
    lastSeen = memPresence.get(room) ?? 0;
  } else {
    try {
      const info = await head(presenceKey(room));
      const res = await fetch(info.url + "?t=" + Date.now(), { cache: "no-store" });
      if (res.ok) lastSeen = ((await res.json()) as { boxLastSeen?: number }).boxLastSeen ?? 0;
    } catch {
      lastSeen = 0; // no ping yet
    }
  }
  return { listening: Date.now() - lastSeen < PRESENCE_WINDOW_MS, lastSeen };
}
