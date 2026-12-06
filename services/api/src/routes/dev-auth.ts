import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  devAuthEnabled,
  expectedDevPassword,
  expectedDevUser,
  parseSessionCookie,
  sessionCookieHeader,
  signSession,
  verifySessionToken,
} from "../lib/dev-auth.js";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export function registerDevAuthRoutes(app: FastifyInstance) {
  app.get("/api/v1/auth/session", async (req) => {
    if (!devAuthEnabled()) {
      return { enabled: false, userId: null };
    }
    const token = parseSessionCookie(req.headers.cookie);
    const session = verifySessionToken(token);
    return {
      enabled: true,
      userId: session?.userId ?? null,
      expectedUser: expectedDevUser(),
    };
  });

  app.post("/api/v1/auth/login", async (req, reply) => {
    if (!devAuthEnabled()) {
      return reply.status(404).send({ error: "dev_auth_disabled" });
    }
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    if (
      parsed.data.username !== expectedDevUser() ||
      parsed.data.password !== expectedDevPassword()
    ) {
      return reply.status(401).send({ error: "invalid_credentials" });
    }
    const token = signSession({
      userId: expectedDevUser(),
      issuedAt: Date.now(),
    });
    reply.header("set-cookie", sessionCookieHeader(token));
    return { userId: expectedDevUser() };
  });
}
