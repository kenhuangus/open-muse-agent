import type { FastifyInstance } from "fastify";
import { z } from "zod";

export async function registerBrowserRoutes(
  app: FastifyInstance,
  deps: { browserServiceUrl?: string; defaultOwnerId: string }
): Promise<void> {
  const root = deps.browserServiceUrl?.replace(/\/$/, "");

  app.get("/api/v1/browser/health", async (_req, reply) => {
    if (!root) {
      return reply.status(503).send({
        ok: false,
        configured: false,
        message: "Set OPEN_MUSE_BROWSER_URL or BROWSER_SERVICE_URL",
      });
    }
    try {
      const res = await fetch(`${root}/health`, { signal: AbortSignal.timeout(5_000) });
      const body = await res.json();
      return { ok: res.ok, configured: true, upstream: body };
    } catch (e) {
      return reply.status(502).send({
        ok: false,
        configured: true,
        message: e instanceof Error ? e.message : String(e),
      });
    }
  });

  app.post("/api/v1/browser/session", async (_req, reply) => {
    if (!root) {
      return reply.status(503).send({ error: "browser_not_configured" });
    }
    const res = await fetch(`${root}/v1/session`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: deps.defaultOwnerId }),
      signal: AbortSignal.timeout(60_000),
    });
    const text = await res.text();
    if (!res.ok) return reply.status(res.status).send({ error: text.slice(0, 400) });
    return JSON.parse(text);
  });

  app.get("/api/v1/browser/screenshot", async (req, reply) => {
    if (!root) {
      return reply.status(503).send({ error: "browser_not_configured" });
    }
    const sessionId = String((req.query as { sessionId?: string }).sessionId ?? "");
    if (!sessionId) return reply.status(400).send({ error: "sessionId_required" });
    const res = await fetch(
      `${root}/v1/screenshot?sessionId=${encodeURIComponent(sessionId)}`,
      { signal: AbortSignal.timeout(30_000) }
    );
    const text = await res.text();
    if (!res.ok) return reply.status(res.status).send({ error: text.slice(0, 400) });
    return JSON.parse(text);
  });

  const navigateSchema = z.object({
    sessionId: z.string().uuid(),
    url: z.string().url(),
  });

  app.post("/api/v1/browser/navigate", async (req, reply) => {
    if (!root) {
      return reply.status(503).send({ error: "browser_not_configured" });
    }
    const parsed = navigateSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const res = await fetch(`${root}/v1/navigate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...parsed.data,
        agentId: "open-muse-ui",
        userId: deps.defaultOwnerId,
      }),
      signal: AbortSignal.timeout(120_000),
    });
    const text = await res.text();
    if (!res.ok) return reply.status(res.status).send({ error: text.slice(0, 400) });
    return JSON.parse(text);
  });
}