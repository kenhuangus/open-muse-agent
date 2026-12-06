import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { createConnectorRegistry } from "@open-muse/connectors";

export async function registerConnectorRoutes(
  app: FastifyInstance,
  pool: Pool,
  ownerId: string
): Promise<void> {
  const registry = createConnectorRegistry();

  app.get("/api/v1/connectors", async () => {
    const disabled = await pool.query(
      `SELECT connector_id FROM connector_installations
       WHERE owner_id = $1 AND enabled = false`,
      [ownerId]
    );
    const disabledSet = new Set(disabled.rows.map((r) => String(r.connector_id)));
    return registry.listManifests().map((manifest) => ({
      ...manifest,
      enabled: !disabledSet.has(manifest.id),
      installed: true,
    }));
  });

  app.post<{ Params: { id: string } }>(
    "/api/v1/connectors/:id/disable",
    async (req, reply) => {
      if (!registry.has(req.params.id)) {
        return reply.status(404).send({ error: "not_found" });
      }
      await pool.query(
        `INSERT INTO connector_installations (owner_id, connector_id, enabled, updated_at)
         VALUES ($1, $2, false, now())
         ON CONFLICT (owner_id, connector_id)
         DO UPDATE SET enabled = false, updated_at = now()`,
        [ownerId, req.params.id]
      );
      return { connectorId: req.params.id, enabled: false };
    }
  );

  app.post<{ Params: { id: string } }>(
    "/api/v1/connectors/:id/enable",
    async (req, reply) => {
      if (!registry.has(req.params.id)) {
        return reply.status(404).send({ error: "not_found" });
      }
      await pool.query(
        `INSERT INTO connector_installations (owner_id, connector_id, enabled, updated_at)
         VALUES ($1, $2, true, now())
         ON CONFLICT (owner_id, connector_id)
         DO UPDATE SET enabled = true, updated_at = now()`,
        [ownerId, req.params.id]
      );
      return { connectorId: req.params.id, enabled: true };
    }
  );

  app.post<{ Params: { id: string } }>(
    "/api/v1/connectors/:id/test",
    async (req, reply) => {
      const disabled = await pool.query(
        `SELECT enabled FROM connector_installations
         WHERE owner_id = $1 AND connector_id = $2`,
        [ownerId, req.params.id]
      );
      if (disabled.rows[0] && disabled.rows[0].enabled === false) {
        return reply.status(403).send({
          error: "connector_disabled",
          message: "Connector is disabled",
        });
      }
      const result = await registry.testConnection(req.params.id);
      if (!result.ok) return reply.status(400).send(result);
      return result;
    }
  );
}