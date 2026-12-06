import Fastify from "fastify";
import cors from "@fastify/cors";
import { z } from "zod";
import type { Browser } from "playwright";
import { captureAccessibilitySnapshot } from "./a11y-snapshot.js";
import {
  buildClickRequest,
  buildNavigateRequest,
  buildTypeRequest,
} from "./browser-actions.js";
import { guardWithSentinel } from "./policy-guard.js";
import { SessionManager } from "./session-manager.js";
import type { SentinelEvaluateFn } from "./sentinel-client.js";

const agentContextSchema = z.object({
  requestId: z.string().uuid().optional(),
  agentId: z.string().min(1),
  userId: z.string().min(1),
  taskId: z.string().uuid().optional(),
});

const createSessionSchema = z.object({
  userId: z.string().min(1),
  viewport: z
    .object({
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    })
    .optional(),
});

const navigateSchema = agentContextSchema.extend({
  sessionId: z.string().uuid(),
  url: z.string().url(),
});

const clickSchema = agentContextSchema.extend({
  sessionId: z.string().uuid(),
  selector: z.string().min(1),
});

const typeSchema = agentContextSchema.extend({
  sessionId: z.string().uuid(),
  selector: z.string().min(1),
  text: z.string(),
});

export interface BrowserAppDeps {
  serviceName: string;
  sessions: SessionManager;
  evaluateSentinel: SentinelEvaluateFn;
}

export async function buildApp(deps: BrowserAppDeps) {
  const app = Fastify({ logger: true });
  await app.register(cors, { origin: true });

  app.get("/health", async () => ({
    ok: true,
    service: deps.serviceName,
    activeSessions: deps.sessions.activeSessionCount(),
  }));

  app.post("/v1/session", async (req, reply) => {
    const parsed = createSessionSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    try {
      const created = await deps.sessions.createSession(
        parsed.data.userId,
        parsed.data.viewport
      );
      return created;
    } catch (err) {
      req.log.error({ err }, "session_create_failed");
      return reply.status(500).send({ error: "session_create_failed" });
    }
  });

  app.post("/v1/navigate", async (req, reply) => {
    const parsed = navigateSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const session = deps.sessions.getSession(parsed.data.sessionId);
    if (!session) return reply.status(404).send({ error: "session_not_found" });

    const policyReq = buildNavigateRequest(parsed.data, parsed.data.url);
    const gate = await guardWithSentinel(deps.evaluateSentinel, policyReq);
    if (!gate.ok) return reply.status(gate.statusCode).send(gate.body);

    try {
      await session.page.goto(parsed.data.url, {
        waitUntil: "domcontentloaded",
        timeout: 60_000,
      });
      const snapshot = await captureAccessibilitySnapshot(session.page);
      return {
        sessionId: parsed.data.sessionId,
        url: session.page.url(),
        title: await session.page.title(),
        snapshot,
      };
    } catch (err) {
      req.log.error({ err }, "navigate_failed");
      return reply.status(502).send({ error: "navigate_failed" });
    }
  });

  app.get<{ Querystring: { sessionId?: string } }>(
    "/v1/screenshot",
    async (req, reply) => {
      const sessionId = req.query.sessionId;
      if (!sessionId) {
        return reply.status(400).send({ error: "sessionId_required" });
      }
      const session = deps.sessions.getSession(sessionId);
      if (!session) return reply.status(404).send({ error: "session_not_found" });

      try {
        const buffer = await session.page.screenshot({ type: "png" });
        return {
          sessionId,
          mimeType: "image/png",
          imageBase64: buffer.toString("base64"),
        };
      } catch (err) {
        req.log.error({ err }, "screenshot_failed");
        return reply.status(502).send({ error: "screenshot_failed" });
      }
    }
  );

  app.post("/v1/click", async (req, reply) => {
    const parsed = clickSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const session = deps.sessions.getSession(parsed.data.sessionId);
    if (!session) return reply.status(404).send({ error: "session_not_found" });

    const pageUrl = session.page.url();
    const policyReq = buildClickRequest(
      parsed.data,
      parsed.data.selector,
      pageUrl
    );
    const gate = await guardWithSentinel(deps.evaluateSentinel, policyReq);
    if (!gate.ok) return reply.status(gate.statusCode).send(gate.body);

    try {
      await session.page.click(parsed.data.selector, { timeout: 30_000 });
      const snapshot = await captureAccessibilitySnapshot(session.page);
      return {
        sessionId: parsed.data.sessionId,
        url: session.page.url(),
        snapshot,
      };
    } catch (err) {
      req.log.error({ err }, "click_failed");
      return reply.status(502).send({ error: "click_failed" });
    }
  });

  app.post("/v1/type", async (req, reply) => {
    const parsed = typeSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const session = deps.sessions.getSession(parsed.data.sessionId);
    if (!session) return reply.status(404).send({ error: "session_not_found" });

    const pageUrl = session.page.url();
    const policyReq = buildTypeRequest(
      parsed.data,
      parsed.data.selector,
      parsed.data.text,
      pageUrl
    );
    const gate = await guardWithSentinel(deps.evaluateSentinel, policyReq);
    if (!gate.ok) return reply.status(gate.statusCode).send(gate.body);

    try {
      await session.page.fill(parsed.data.selector, parsed.data.text, {
        timeout: 30_000,
      });
      const snapshot = await captureAccessibilitySnapshot(session.page);
      return {
        sessionId: parsed.data.sessionId,
        url: session.page.url(),
        snapshot,
      };
    } catch (err) {
      req.log.error({ err }, "type_failed");
      return reply.status(502).send({ error: "type_failed" });
    }
  });

  return app;
}

export function createSessionManager(
  launchBrowser: () => Promise<Browser>
): SessionManager {
  return new SessionManager(launchBrowser);
}