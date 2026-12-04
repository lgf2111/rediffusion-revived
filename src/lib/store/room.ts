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

import { put, head } from "@vercel/blob";
import type { Channel, Dialect } from "@/lib/broadcast/types";

/** A queued family message, in the API's backend broadcast shape (+ seq/at). */
export interface RoomMessage {
  id: string;
  channel: Channel;
  dialect: Dialect;
  scriptChinese: string;
  scriptEnglish: string;
  /** Monotonic id so the box only plays messages newer than it has seen. */
  seq: number;
  at: string;
}

export interface RoomState {
  messages: RoomMessage[];
  /** Box heartbeat: epoch ms of the box's last ping while listening. */
  boxLastSeen: number;
  nextSeq: number;
}

function empty(): RoomState {
  return { messages: [], boxLastSeen: 0, nextSeq: 1 };
}

/** A box is "listening" if it pinged within this window. */
export const PRESENCE_WINDOW_MS = 30_000;

function hasBlob(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

// Only sane for a single process; Vercel has many, so this is dev/test-only.
const mem = new Map<string, RoomState>();

/** Allow only simple room ids so they're safe in a blob path. */
export function safeRoom(raw: string | null | undefined): string {
  const r = (raw ?? "demo").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
  return r || "demo";
}

function key(room: string): string {
  return `rooms/${room}.json`;
}

async function read(room: string): Promise<RoomState> {
  if (!hasBlob()) return mem.get(room) ?? empty();
  try {
    const info = await head(key(room));
    // Public blob URLs are CDN-cached; bust it so we never read a stale version
    // after a write (critical for presence + sequential sends).
    const bust = info.url + (info.url.includes("?") ? "&" : "?") + "t=" + Date.now();
    const res = await fetch(bust, { cache: "no-store" });
    if (!res.ok) return empty();
    return (await res.json()) as RoomState;
  } catch {
    // No blob yet (404) or transient error: start empty.
    return empty();
  }
}

async function write(room: string, state: RoomState): Promise<void> {
  if (!hasBlob()) {
    mem.set(room, state);
    return;
  }
  await put(key(room), JSON.stringify(state), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
}

export type NewMessage = Omit<RoomMessage, "seq" | "at">;

/** Family sends a message into the room; returns the stored message with seq. */
export async function addMessage(room: string, msg: NewMessage): Promise<RoomMessage> {
  const s = await read(room);
  const stored: RoomMessage = { ...msg, seq: s.nextSeq, at: new Date().toISOString() };
  s.messages.push(stored);
  // Keep the room small; the box pulls by seq so trimming old ones is safe.
  if (s.messages.length > 50) s.messages = s.messages.slice(-50);
  s.nextSeq = stored.seq + 1;
  await write(room, s);
  return stored;
}

/** Box pulls messages newer than `sinceSeq`. */
export async function messagesSince(room: string, sinceSeq: number): Promise<RoomMessage[]> {
  const s = await read(room);
  return s.messages.filter((m) => m.seq > sinceSeq);
}

/** Box heartbeat while listening. */
export async function pingBox(room: string): Promise<void> {
  const s = await read(room);
  s.boxLastSeen = Date.now();
  await write(room, s);
}

export interface Presence {
  listening: boolean;
  lastSeen: number; // epoch ms, 0 if never
}

/** Family reads whether the box is currently listening. */
export async function getPresence(room: string): Promise<Presence> {
  const s = await read(room);
  return { listening: Date.now() - s.boxLastSeen < PRESENCE_WINDOW_MS, lastSeen: s.boxLastSeen };
}
