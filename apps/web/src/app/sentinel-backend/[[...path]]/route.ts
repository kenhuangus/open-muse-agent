import { NextRequest } from "next/server";
import { sentinelUpstreamBase } from "@/lib/upstream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ path?: string[] }> };

async function proxy(req: NextRequest, ctx: Ctx) {
  const base = sentinelUpstreamBase();
  if (!base) {
    return new Response(JSON.stringify({ error: "sentinel_upstream_unconfigured" }), {
      status: 503,
      headers: { "content-type": "application/json" },
    });
  }

  const { path = [] } = await ctx.params;
  const suffix = path.join("/");
  const target = `${base}/${suffix}${req.nextUrl.search}`;

  const headers = new Headers(req.headers);
  headers.delete("host");
  headers.delete("connection");

  const upstream = await fetch(target, {
    method: req.method,
    headers,
    redirect: "manual",
  });

  const out = new Headers(upstream.headers);
  out.delete("content-encoding");
  out.delete("transfer-encoding");

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: out,
  });
}

export const GET = proxy;
export const POST = proxy;