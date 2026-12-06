import type { Pool } from "pg";
import type { Queue } from "bullmq";
import { randomUUID } from "node:crypto";
import type { EventPublisher } from "./event-bus.js";
import type { ScheduledJob } from "./types.js";
import { nextCronRun } from "./cron.js";
import { ScheduleRepository } from "./repository.js";

export interface FireDeps {
  pool: Pool;
  taskQueue: Queue<{ taskId: string; ownerId: string }>;
  events: EventPublisher;
  schedules: ScheduleRepository;
}

export async function fireScheduledJob(
  deps: FireDeps,
  job: ScheduledJob
): Promise<{ taskId: string }> {
  const { title, objective, priority, runInBackground } = job.payload;
  const taskId = randomUUID();
  const now = new Date().toISOString();
  const state = runInBackground === false ? "CREATED" : "READY";

  await deps.pool.query(
    `INSERT INTO agent_tasks (
        id, owner_id, title, objective, state, priority, plan, tool_history,
        intermediate_results, created_at, updated_at, last_checkpoint_sequence
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [
      taskId,
      job.ownerId,
      title,
      objective,
      state,
      priority ?? 0,
      "[]",
      "[]",
      "{}",
      now,
      now,
      0,
    ]
  );

  await deps.events.publish({
    type: "scheduler.fired",
    payload: { scheduleId: job.id, scheduleName: job.name, taskId },
    userId: job.ownerId,
    taskId,
  });

  await deps.events.publish({
    type: "task.created",
    payload: { taskId },
    userId: job.ownerId,
    taskId,
  });

  if (runInBackground !== false) {
    await deps.taskQueue.add("execute", { taskId, ownerId: job.ownerId });
  }

  const nextRunAt = job.cron ? nextCronRun(job.cron).toISOString() : null;
  await deps.schedules.markRun(job.id, job.ownerId, nextRunAt);

  return { taskId };
}