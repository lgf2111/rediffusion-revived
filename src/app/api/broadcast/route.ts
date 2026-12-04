import { NextRequest, NextResponse } from "next/server";
import { rewriteToDialect } from "@/lib/broadcast/llm";
import { fetchHeadlines } from "@/lib/broadcast/news";
import { Broadcast, Channel, Dialect, SourceItem } from "@/lib/broadcast/types";
import { SENDER, LISTENER } from "@/lib/mock/data";

function isDialect(v: unknown): v is Dialect {
  return v === "cantonese" || v === "hokkien";
}

export async function POST(req: NextRequest) {
  let body: { kind?: string; dialect?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const dialect = isDialect(body.dialect) ? body.dialect : "cantonese";
  const kind = body.kind === "message" ? "message" : "news";

  let source: SourceItem;
  let channel: Channel;

  if (kind === "message") {
    const text = (body.text ?? "").trim();
    if (!text) return NextResponse.json({ error: "message text required" }, { status: 400 });
    source = { title: text, kind: "message", fromName: SENDER.nameZh, toName: LISTENER.nameZh };
    channel = "family";
  } else {
    const headlines = await fetchHeadlines(1);
    source = headlines[0];
    channel = "news";
  }

  const script = await rewriteToDialect(source, dialect);
  const broadcast: Broadcast = {
    id: crypto.randomUUID(),
    channel,
    dialect,
    title: script.title,
    scriptChinese: script.scriptChinese,
    scriptEnglish: script.scriptEnglish,
    createdAt: new Date().toISOString(),
  };
  // `model` is handy for debugging/telemetry but not part of the public type
  return NextResponse.json({ ...broadcast, model: script.model });
}
