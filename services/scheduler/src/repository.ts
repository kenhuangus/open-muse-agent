import type { Pool } from "pg";
import { randomUUID } from "node:crypto";
import type { ScheduleTaskPayload, ScheduledJob } from "./types.js";

export interface CreateScheduleInput {
  ownerId: string;
  name: string;
  cron?: string | null;
  naturalSchedule?: string | null;
  payload: ScheduleTaskPayload;
  enabled?: boolean;
  nextRunAt?: string | null;
}

export class ScheduleRepository {
  constructor(private readonly pool: Pool) {}

  async create(input: CreateScheduleInput): Promise<ScheduledJob> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const enabled = input.enabled ?? true;
    await this.pool.query(
      `INSERT INTO scheduled_jobs (
        id, owner_id, name, cron, natural_schedule, payload, enabled, next_run_at, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        id,
        input.ownerId,
        input.name,
        input.cron ?? null,
        input.naturalSchedule ?? null,
        JSON.stringify(input.payload),
        enabled,
        input.nextRunAt ?? null,
        now,
      ]
    );
    return (await this.get(id, input.ownerId))!;
  }

  async get(id: string, ownerId: string): Promise<ScheduledJob | null> {
    const r = await this.pool.query(
      `SELECT * FROM scheduled_jobs WHERE id = $1 AND owner_id = $2`,
      [id, ownerId]
    );
    if (!r.rowCount) return null;
    return rowToJob(r.rows[0]);
  }

  async list(ownerId: string, limit = 100): Promise<ScheduledJob[]> {
    const r = await this.pool.query(
      `SELECT * FROM scheduled_jobs WHERE owner_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [ownerId, limit]
    );
    return r.rows.map(rowToJob);
  }

  async delete(id: string, ownerId: string): Promise<boolean> {
    const r = await this.pool.query(
      `DELETE FROM scheduled_jobs WHERE id = $1 AND owner_id = $2`,
      [id, ownerId]
    );
    return (r.rowCount ?? 0) > 0;
  }

  async listEnabledWithCron(): Promise<ScheduledJob[]> {
    const r = await this.pool.query(
      `SELECT * FROM scheduled_jobs WHERE enabled = true AND cron IS NOT NULL`
    );
    return r.rows.map(rowToJob);
  }

  async markRun(id: string, ownerId: string, nextRunAt: string | null): Promise<void> {
    const now = new Date().toISOString();
    await this.pool.query(
      `UPDATE scheduled_jobs SET last_run_at = $1, next_run_at = $2 WHERE id = $3 AND owner_id = $4`,
      [now, nextRunAt, id, ownerId]
    );
  }

  async setNextRun(id: string, ownerId: string, nextRunAt: string | null): Promise<void> {
    await this.pool.query(
      `UPDATE scheduled_jobs SET next_run_at = $1 WHERE id = $2 AND owner_id = $3`,
      [nextRunAt, id, ownerId]
    );
  }
}

function rowToJob(row: Record<string, unknown>): ScheduledJob {
  const payload =
    typeof row.payload === "string"
      ? (JSON.parse(row.payload) as ScheduleTaskPayload)
      : (row.payload as ScheduleTaskPayload);
  return {
    id: String(row.id),
    ownerId: String(row.owner_id),
    name: String(row.name),
    cron: row.cron == null ? null : String(row.cron),
    naturalSchedule: row.natural_schedule == null ? null : String(row.natural_schedule),
    payload,
    enabled: Boolean(row.enabled),
    lastRunAt: row.last_run_at ? new Date(String(row.last_run_at)).toISOString() : null,
    nextRunAt: row.next_run_at ? new Date(String(row.next_run_at)).toISOString() : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
  };
}