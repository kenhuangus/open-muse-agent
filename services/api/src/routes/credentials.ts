import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { CredentialVault, type CredentialStore } from "@open-muse/credentials";

const putSchema = z.object({
  connectorId: z.string().min(1),
  label: z.string().min(1),
  secret: z.string().min(1),
});

export function registerCredentialRoutes(
  app: FastifyInstance,
  opts: { vault: CredentialVault; defaultOwnerId: string }
) {
  app.get("/api/v1/credentials", async () => {
    return opts.vault.listMetadata(opts.defaultOwnerId);
  });

  app.get<{ Params: { id: string } }>("/api/v1/credentials/:id", async (req, reply) => {
    // Agent-safe path: metadata only (FP-22 / E1).
    const meta = await opts.vault.agentSafeGet(req.params.id);
    if (!meta) return reply.status(404).send({ error: "not_found" });
    return meta;
  });

  app.post("/api/v1/credentials", async (req, reply) => {
    const parsed = putSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const meta = await opts.vault.storeSecret({
      ownerId: opts.defaultOwnerId,
      connectorId: parsed.data.connectorId,
      label: parsed.data.label,
      secret: parsed.data.secret,
    });
    return reply.status(201).send(meta);
  });

  /** Privileged reveal — blocked unless OPEN_MUSE_CREDENTIAL_ADMIN=1. */
  app.post<{ Params: { id: string } }>(
    "/api/v1/credentials/:id/reveal",
    async (req, reply) => {
      if (process.env.OPEN_MUSE_CREDENTIAL_ADMIN !== "1") {
        return reply.status(403).send({ error: "admin_required" });
      }
      try {
        const secret = await opts.vault.revealSecret(req.params.id, { role: "admin" });
        return { secret };
      } catch {
        return reply.status(404).send({ error: "not_found" });
      }
    }
  );
}

export type { CredentialStore };
