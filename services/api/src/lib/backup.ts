import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Pool } from "pg";

export type BackupPayload = {
  version: 1;
  createdAt: string;
  ownerId: string;
  memories: Array<Record<string, unknown>>;
  scheduledJobs: Array<Record<string, unknown>>;
  connectorInstallations: Array<Record<string, unknown>>;
};

export function backupPath(root: string, ownerId: string): string {
  return join(root, `backup-${ownerId}.json`);
}

export async function createBackup(
  pool: Pool,
  opts: { ownerId: string; backupRoot: string }
): Promise<{ path: string; payload: BackupPayload }> {
  const memories = (
    await pool.query(`SELECT * FROM memories WHERE owner_id = $1 ORDER BY created_at`, [
      opts.ownerId,
    ])
  ).rows;
  const scheduledJobs = (
    await pool.query(`SELECT * FROM scheduled_jobs WHERE owner_id = $1 ORDER BY created_at`, [
      opts.ownerId,
    ])
  ).rows;
  let connectorInstallations: Array<Record<string, unknown>> = [];
  try {
    connectorInstallations = (
      await pool.query(
        `SELECT * FROM connector_installations WHERE owner_id = $1 ORDER BY updated_at`,
        [opts.ownerId]
      )
    ).rows;
  } catch {
    connectorInstallations = [];
  }

  const payload: BackupPayload = {
    version: 1,
    createdAt: new Date().toISOString(),
    ownerId: opts.ownerId,
    memories,
    scheduledJobs,
    connectorInstallations,
  };
  const path = backupPath(opts.backupRoot, opts.ownerId);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(payload, null, 2), "utf8");
  return { path, payload };
}

export async function wipeOwnerSubset(pool: Pool, ownerId: string): Promise<void> {
  await pool.query(
    `DELETE FROM memory_embeddings WHERE memory_id IN (SELECT id FROM memories WHERE owner_id = $1)`,
    [ownerId]
  );
  await pool.query(`DELETE FROM memories WHERE owner_id = $1`, [ownerId]);
  await pool.query(`DELETE FROM scheduled_jobs WHERE owner_id = $1`, [ownerId]);
  try {
    await pool.query(`DELETE FROM connector_installations WHERE owner_id = $1`, [ownerId]);
  } catch {
    /* older schemas */
  }
}

export async function restoreBackup(
  pool: Pool,
  opts: { ownerId: string; backupRoot: string; path?: string }
): Promise<BackupPayload> {
  const path = opts.path ?? backupPath(opts.backupRoot, opts.ownerId);
  const raw = JSON.parse(await readFile(path, "utf8")) as BackupPayload;
  if (raw.version !== 1) throw new Error("unsupported_backup_version");
  if (raw.ownerId !== opts.ownerId) throw new Error("backup_owner_mismatch");

  await wipeOwnerSubset(pool, opts.ownerId);

  for (const m of raw.memories) {
    await pool.query(
      `INSERT INTO memories (
        id, owner_id, kind, namespace, content, metadata, source, confidence, sensitivity,
        expires_at, graph_refs, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      ON CONFLICT (id) DO NOTHING`,
      [
        m.id,
        m.owner_id,
        m.kind,
        m.namespace,
        m.content,
        JSON.stringify(m.metadata ?? {}),
        JSON.stringify(m.source),
        m.confidence,
        m.sensitivity,
        m.expires_at ?? null,
        m.graph_refs != null ? JSON.stringify(m.graph_refs) : null,
        m.created_at,
        m.updated_at,
      ]
    );
  }

  for (const j of raw.scheduledJobs) {
    await pool.query(
      `INSERT INTO scheduled_jobs (
        id, owner_id, name, cron, natural_schedule, payload, enabled, last_run_at, next_run_at, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      ON CONFLICT (id) DO NOTHING`,
      [
        j.id,
        j.owner_id,
        j.name,
        j.cron ?? null,
        j.natural_schedule ?? null,
        JSON.stringify(j.payload ?? {}),
        j.enabled ?? true,
        j.last_run_at ?? null,
        j.next_run_at ?? null,
        j.created_at,
      ]
    );
  }

  for (const c of raw.connectorInstallations) {
    await pool.query(
      `INSERT INTO connector_installations (owner_id, connector_id, enabled, config, updated_at)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (owner_id, connector_id) DO UPDATE SET
         enabled = EXCLUDED.enabled,
         config = EXCLUDED.config,
         updated_at = EXCLUDED.updated_at`,
      [
        c.owner_id,
        c.connector_id,
        c.enabled ?? true,
        JSON.stringify(c.config ?? {}),
        c.updated_at ?? new Date().toISOString(),
      ]
    );
  }

  return raw;
}
