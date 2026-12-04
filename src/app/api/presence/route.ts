import { NextRequest, NextResponse } from "next/server";
import { getPresence, pingBox, safeRoom } from "@/lib/store/room";


// GET /api/presence?room=demo — family reads whether the box is listening now.
export async function GET(req: NextRequest) {
  const room = safeRoom(req.nextUrl.searchParams.get("room"));
  const p = await getPresence(room);
  return NextResponse.json({ room, ...p });
}

// POST /api/presence — box heartbeat while Ah Ma is listening.
export async function POST(req: NextRequest) {
  let body: { room?: string };
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const room = safeRoom(body.room);
  await pingBox(room);
  return NextResponse.json({ room, ok: true });
}
