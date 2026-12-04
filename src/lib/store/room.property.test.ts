import { describe, it, expect, beforeEach, vi } from "vitest";
import fc from "fast-check";
import {
  addMessage,
  messagesSince,
  pingBox,
  getPresence,
  safeRoom,
  PRESENCE_WINDOW_MS,
  type NewMessage,
} from "./room";

// These tests exercise the in-memory path (no BLOB_READ_WRITE_TOKEN set), which
// is deterministic. The Blob path is the same logic over append-only blobs.
beforeEach(() => {
  delete process.env.BLOB_READ_WRITE_TOKEN;
  vi.restoreAllMocks();
});

const msg = (text: string): NewMessage => ({
  id: "m",
  channel: "family",
  dialect: "cantonese",
  scriptChinese: "你好",
  scriptEnglish: text,
});

let roomCounter = 0;
const freshRoom = () => "room" + roomCounter++;

// seq is a timestamp (ms); make Date.now() strictly increase so seqs are unique
// and ordered regardless of how fast the test runs.
function monotonicClock(start = 1_000_000_000_000) {
  let t = start;
  vi.spyOn(Date, "now").mockImplementation(() => (t += 1));
}

describe("room message queue", () => {
  it("returns messages in increasing seq order", async () => {
    await fc.assert(
      fc.asyncProperty(fc.array(fc.string(), { minLength: 1, maxLength: 20 }), async (texts) => {
        monotonicClock();
        const room = freshRoom();
        for (const t of texts) await addMessage(room, msg(t));
        const all = await messagesSince(room, 0);
        expect(all).toHaveLength(texts.length);
        for (let i = 1; i < all.length; i++) expect(all[i].seq).toBeGreaterThan(all[i - 1].seq);
      }),
    );
  });

  it("messagesSince(lastSeenSeq) never replays an already-seen message", async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 15 }), async (count) => {
        monotonicClock();
        const room = freshRoom();
        for (let i = 0; i < count; i++) await addMessage(room, msg("t" + i));
        // Simulate a box that polls after each message: it must see each exactly once.
        let since = 0;
        let seen = 0;
        for (let i = 0; i < count + 3; i++) {
          const batch = await messagesSince(room, since);
          seen += batch.length;
          if (batch.length) since = batch[batch.length - 1].seq;
        }
        expect(seen).toBe(count);
        // A final poll at the latest seq yields nothing.
        expect(await messagesSince(room, since)).toHaveLength(0);
      }),
    );
  });
});

describe("room presence", () => {
  it("is listening right after a ping and not after the window elapses", async () => {
    const room = freshRoom();
    const base = 1_000_000_000_000;
    const spy = vi.spyOn(Date, "now").mockReturnValue(base);
    await pingBox(room);
    expect((await getPresence(room)).listening).toBe(true);

    spy.mockReturnValue(base + PRESENCE_WINDOW_MS - 1);
    expect((await getPresence(room)).listening).toBe(true);

    spy.mockReturnValue(base + PRESENCE_WINDOW_MS + 1);
    expect((await getPresence(room)).listening).toBe(false);
  });

  it("reports not listening and lastSeen 0 before any ping", async () => {
    const p = await getPresence(freshRoom());
    expect(p.listening).toBe(false);
    expect(p.lastSeen).toBe(0);
  });
});

describe("safeRoom", () => {
  it("always yields a non-empty id of allowed chars", () => {
    fc.assert(
      fc.property(fc.option(fc.string(), { nil: undefined }), (raw) => {
        const r = safeRoom(raw);
        expect(r.length).toBeGreaterThan(0);
        expect(r).toMatch(/^[a-z0-9_-]+$/);
        expect(r.length).toBeLessThanOrEqual(32);
      }),
    );
  });
});
