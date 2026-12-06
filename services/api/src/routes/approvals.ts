import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";

export async function registerApprovalRoutes(
  app: FastifyInstance,
  pool: Pool,
  defaultOwnerId: string
) {
  app.get("/api/v1/approvals", async () => {
    const r = await pool.query(
      `SELECT id, task_id, status, action, expires_at, created_at
       FROM approvals WHERE owner_id = $1 AND status = 'pending'
       ORDER BY created_at DESC`,
      [defaultOwnerId]
    );
    return r.rows.map((row) => ({
      id: String(row.id),
      taskId: row.task_id ? String(row.task_id) : undefined,
      status: String(row.status),
      action: row.action,
      expiresAt: String(row.expires_at),
      createdAt: String(row.created_at),
    }));
  });

  app.post<{ Params: { id: string } }>("/api/v1/approvals/:id/approve", async (req, reply) => {
    const r = await pool.query(
      `UPDATE approvals SET status = 'approved'
       WHERE id = $1 AND owner_id = $2 AND status = 'pending'
       RETURNING id`,
      [req.params.id, defaultOwnerId]
    );
    if (!r.rowCount) return reply.status(404).send({ error: "not_found" });
    return { approved: true };
  });

  app.post<{ Params: { id: string } }>("/api/v1/approvals/:id/deny", async (req, reply) => {
    const r = await pool.query(
      `UPDATE approvals SET status = 'denied'
       WHERE id = $1 AND owner_id = $2 AND status = 'pending'
       RETURNING id`,
      [req.params.id, defaultOwnerId]
    );
    if (!r.rowCount) return reply.status(404).send({ error: "not_found" });
    return { denied: true };
  });
}