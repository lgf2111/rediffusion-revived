import { NextRequest, NextResponse } from "next/server";
import { addMessage, messagesSince, safeRoom } from "@/lib/store/room";
import { rewriteToDialect } from "@/lib/broadcast/llm";
import { mockRewrite } from "@/lib/broadcast/mock";
import { SENDER, LISTENER } from "@/lib/mock/data";
import type { Dialect } from "@/lib/broadcast/types";


// GET /api/messages?room=demo&since=0 — the box polls for new family messages.
export async function GET(req: NextRequest) {
  const room = safeRoom(req.nextUrl.searchParams.get("room"));
  const since = Number(req.nextUrl.searchParams.get("since") ?? "0") || 0;
  const messages = await messagesSince(room, since);
  return NextResponse.json({ room, messages });
}

// POST /api/messages — family sends an English message; we rewrite it to dialect
// and queue it for the box in this room.
export async function POST(req: NextRequest) {
  let body: { room?: string; text?: string; dialect?: string; from?: string };
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const room = safeRoom(body.room);
  const text = (body.text ?? "").trim();
  if (!text) return NextResponse.json({ error: "empty message" }, { status: 400 });
  const dialect: Dialect = body.dialect === "hokkien" ? "hokkien" : "cantonese";

  const from = typeof body.from === "string" && body.from.trim() ? body.from.trim() : SENDER.nameZh;
  const script = await rewriteToDialect(
    { title: text, kind: "message", fromName: from, toName: LISTENER.nameZh },
    dialect,
  ).catch(() =>
    mockRewrite({ title: text, kind: "message", fromName: from, toName: LISTENER.nameZh }, dialect),
  );

  const stored = await addMessage(room, {
    id: "msg-" + Date.now(),
    channel: "family",
    dialect,
    scriptChinese: script.scriptChinese,
    scriptEnglish: text,
  });
  return NextResponse.json({ room, seq: stored.seq, message: stored });
}
