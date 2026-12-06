import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { createBackup, restoreBackup } from "../lib/backup.js";

export function registerBackupRoutes(
  app: FastifyInstance,
  opts: { pool: Pool; defaultOwnerId: string; backupRoot: string }
) {
  app.post("/api/v1/backup", async () => {
    const { path, payload } = await createBackup(opts.pool, {
      ownerId: opts.defaultOwnerId,
      backupRoot: opts.backupRoot,
    });
    return {
      path,
      createdAt: payload.createdAt,
      counts: {
        memories: payload.memories.length,
        scheduledJobs: payload.scheduledJobs.length,
        connectorInstallations: payload.connectorInstallations.length,
      },
    };
  });

  app.post("/api/v1/backup/restore", async () => {
    const payload = await restoreBackup(opts.pool, {
      ownerId: opts.defaultOwnerId,
      backupRoot: opts.backupRoot,
    });
    return {
      restoredAt: new Date().toISOString(),
      counts: {
        memories: payload.memories.length,
        scheduledJobs: payload.scheduledJobs.length,
        connectorInstallations: payload.connectorInstallations.length,
      },
    };
  });
}
