import { NextResponse } from "next/server";

/** Playwright / dev probes: not served by other localhost apps on :3000. */
export async function GET() {
  return NextResponse.json({ ok: true, product: "open-muse-agent" });
}