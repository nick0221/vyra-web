import { NextResponse } from "next/server";

import { recordView } from "@/lib/analytics";

/**
 * Accepts one page view. Deliberately anonymous: the body carries a path and
 * nothing else, and no request metadata (IP, user agent) is stored.
 */
export async function POST(request: Request) {
  let path: unknown;

  try {
    const body: unknown = await request.json();
    path = typeof body === "object" && body !== null ? (body as { path?: unknown }).path : null;
  } catch {
    path = null;
  }

  if (typeof path !== "string" || !path.startsWith("/") || path.length > 200) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  await recordView(path);
  return NextResponse.json({ ok: true });
}