import { Worker, type Job } from "bullmq";
import type { Redis } from "ioredis";
import type { Pool } from "pg";
import { bullmqOpts, FIRE_JOB_NAME, SCHEDULER_QUEUE } from "./constants.js";
import { EventBus } from "./event-bus.js";
import { SchedulerService } from "./scheduler-service.js";
import type { SchedulerJobData } from "./types.js";

export function startSchedulerWorker(deps: {
  pool: Pool;
  redis: Redis;
}): Worker<SchedulerJobData> {
  const events = new EventBus(deps.redis);
  const service = new SchedulerService({ ...deps, events });

  return new Worker<SchedulerJobData>(
    SCHEDULER_QUEUE,
    async (job: Job<SchedulerJobData>) => {
      if (job.name !== FIRE_JOB_NAME) return;
      const { scheduleId, ownerId } = job.data;
      await service.handleFire(scheduleId, ownerId);
    },
    bullmqOpts(deps.redis)
  );
}