import { NextRequest, NextResponse } from "next/server";
import { createPairing, getByCode } from "@/lib/store/store";
import { parseCode, formatCode } from "@/lib/pairing/code";

// POST: grandchild creates a pairing -> returns code. GET ?code=: box resolves a code.
export async function POST(req: NextRequest) {
  let body: { dialect?: string };
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const dialect = body.dialect === "hokkien" ? "hokkien" : "cantonese";
  const p = createPairing(dialect);
  return NextResponse.json({ id: p.id, code: p.code, display: formatCode(p.code), dialect: p.dialect });
}

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("code") ?? "";
  const code = parseCode(raw);
  if (!code) return NextResponse.json({ error: "invalid code" }, { status: 400 });
  const p = getByCode(code);
  if (!p) return NextResponse.json({ error: "unknown code" }, { status: 404 });
  return NextResponse.json({ id: p.id, dialect: p.dialect });
}
