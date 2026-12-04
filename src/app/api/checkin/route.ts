import { NextRequest, NextResponse } from "next/server";
import { getPairing, recordCheckIn, ensureDemoPairing, DEMO_PAIRING_ID } from "@/lib/store/store";
import { checkInStatus, DeadlineTime } from "@/lib/checkin/status";

const DEFAULT_DEADLINE: DeadlineTime = { hour: 11, minute: 0 };

// POST: listener presses "I'm OK". GET: family reads status.
export async function POST(req: NextRequest) {
  let body: { pairingId?: string };
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const id = body.pairingId || DEMO_PAIRING_ID;
  if (id === DEMO_PAIRING_ID) ensureDemoPairing();
  const ok = recordCheckIn(id);
  if (!ok) return NextResponse.json({ error: "unknown pairing" }, { status: 404 });
  const p = getPairing(id)!;
  return NextResponse.json({ status: "ok", at: p.lastCheckIn });
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("pairingId") || DEMO_PAIRING_ID;
  if (id === DEMO_PAIRING_ID) ensureDemoPairing();
  const p = getPairing(id);
  if (!p) return NextResponse.json({ error: "unknown pairing" }, { status: 404 });
  const last = p.lastCheckIn ? new Date(p.lastCheckIn) : null;
  const status = checkInStatus(last, DEFAULT_DEADLINE, new Date());
  return NextResponse.json({ status, at: p.lastCheckIn, deadline: DEFAULT_DEADLINE });
}
