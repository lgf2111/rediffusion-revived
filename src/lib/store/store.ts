import { generateCode } from "@/lib/pairing/code";
import { Broadcast } from "@/lib/broadcast/types";

/**
 * In-memory store for the demo: pairings, the box's queued broadcasts, and
 * check-ins. No accounts, so judges can try instantly. A hosted KV would slot
 * in behind this same interface for production.
 *
 * Note: resets on server restart / per serverless instance. Fine for a demo;
 * documented as a known limit.
 */
export interface Pairing {
  id: string;
  code: string;
  dialect: "cantonese" | "hokkien";
  createdAt: string;
  lastCheckIn: string | null;
  queue: Broadcast[]; // broadcasts waiting for the box to play
}

const pairings = new Map<string, Pairing>(); // id -> pairing
const byCode = new Map<string, string>(); // code -> id

function uid() {
  return (globalThis.crypto ?? require("node:crypto").webcrypto).randomUUID();
}

export function createPairing(dialect: Pairing["dialect"]): Pairing {
  let code = generateCode();
  while (byCode.has(code)) code = generateCode(); // avoid collision
  const p: Pairing = {
    id: uid(),
    code,
    dialect,
    createdAt: new Date().toISOString(),
    lastCheckIn: null,
    queue: [],
  };
  pairings.set(p.id, p);
  byCode.set(code, p.id);
  return p;
}

export function getPairing(id: string): Pairing | undefined {
  return pairings.get(id);
}

export function getByCode(code: string): Pairing | undefined {
  const id = byCode.get(code);
  return id ? pairings.get(id) : undefined;
}

export function enqueueBroadcast(id: string, b: Broadcast): boolean {
  const p = pairings.get(id);
  if (!p) return false;
  p.queue.push(b);
  return true;
}

/** Box pulls and clears its queue. */
export function drainQueue(id: string): Broadcast[] {
  const p = pairings.get(id);
  if (!p) return [];
  const q = p.queue;
  p.queue = [];
  return q;
}

export function recordCheckIn(id: string, at: Date = new Date()): boolean {
  const p = pairings.get(id);
  if (!p) return false;
  p.lastCheckIn = at.toISOString();
  return true;
}

/** Demo convenience: a seeded pairing so the demo page works with no setup. */
export const DEMO_PAIRING_ID = "demo";
export function ensureDemoPairing(): Pairing {
  let p = pairings.get(DEMO_PAIRING_ID);
  if (!p) {
    p = {
      id: DEMO_PAIRING_ID,
      code: "DEMO26",
      dialect: "cantonese",
      createdAt: new Date().toISOString(),
      lastCheckIn: null,
      queue: [],
    };
    pairings.set(p.id, p);
    byCode.set(p.code, p.id);
  }
  return p;
}
