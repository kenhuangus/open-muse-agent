import type { Pool } from "pg";
import type { Redis } from "ioredis";
import { Queue } from "bullmq";
import type { EventPublisher } from "./event-bus.js";
import { bullmqOpts, FIRE_JOB_NAME, SCHEDULER_QUEUE, TASK_QUEUE } from "./constants.js";
import { isValidCron, nextCronRun } from "./cron.js";
import { fireScheduledJob } from "./fire.js";
import { ScheduleRepository, type CreateScheduleInput } from "./repository.js";
import type { ScheduledJob } from "./types.js";

export interface SchedulerServiceDeps {
  pool: Pool;
  redis: Redis;
  events: EventPublisher;
  taskQueue?: Queue<{ taskId: string; ownerId: string }>;
  schedulerQueue?: Queue;
}

export class SchedulerService {
  readonly schedules: ScheduleRepository;
  private readonly schedulerQueue: Queue;
  private readonly taskQueue: Queue<{ taskId: string; ownerId: string }>;

  constructor(private readonly deps: SchedulerServiceDeps) {
    this.schedules = new ScheduleRepository(deps.pool);
    const opts = bullmqOpts(deps.redis);
    this.schedulerQueue = deps.schedulerQueue ?? new Queue(SCHEDULER_QUEUE, opts);
    this.taskQueue =
      deps.taskQueue ?? new Queue<{ taskId: string; ownerId: string }>(TASK_QUEUE, opts);
  }

  private fireDeps() {
    return {
      pool: this.deps.pool,
      taskQueue: this.taskQueue,
      events: this.deps.events,
      schedules: this.schedules,
    };
  }

  async syncAll(): Promise<void> {
    const jobs = await this.schedules.listEnabledWithCron();
    for (const job of jobs) {
      await this.registerRepeatable(job);
    }
  }

  async create(input: Omit<CreateScheduleInput, "nextRunAt">): Promise<ScheduledJob> {
    if (input.cron && !isValidCron(input.cron)) {
      throw new SchedulerValidationError("invalid_cron", "Invalid cron expression");
    }
    if (!input.cron && !input.naturalSchedule) {
      throw new SchedulerValidationError(
        "schedule_required",
        "cron or naturalSchedule is required"
      );
    }

    const enabled = input.enabled ?? true;
    const nextRunAt =
      enabled && input.cron ? nextCronRun(input.cron).toISOString() : null;

    const job = await this.schedules.create({ ...input, enabled, nextRunAt });
    if (enabled && job.cron) {
      await this.registerRepeatable(job);
    }
    return job;
  }

  async delete(id: string, ownerId: string): Promise<boolean> {
    const job = await this.schedules.get(id, ownerId);
    if (!job) return false;
    if (job.cron) {
      await this.unregisterRepeatable(job);
    }
    return this.schedules.delete(id, ownerId);
  }

  async runNow(id: string, ownerId: string): Promise<{ taskId: string }> {
    const job = await this.schedules.get(id, ownerId);
    if (!job) throw new SchedulerNotFoundError(id);
    return fireScheduledJob(this.fireDeps(), job);
  }

  async handleFire(scheduleId: string, ownerId: string): Promise<void> {
    const job = await this.schedules.get(scheduleId, ownerId);
    if (!job || !job.enabled) return;
    await fireScheduledJob(this.fireDeps(), job);
  }

  async registerRepeatable(job: ScheduledJob): Promise<void> {
    if (!job.cron || !job.enabled) return;
    await this.unregisterRepeatable(job);
    await this.schedulerQueue.add(
      FIRE_JOB_NAME,
      { scheduleId: job.id, ownerId: job.ownerId },
      {
        jobId: `schedule-${job.id}`,
        repeat: { pattern: job.cron.trim() },
      }
    );
    await this.schedules.setNextRun(
      job.id,
      job.ownerId,
      nextCronRun(job.cron).toISOString()
    );
  }

  async unregisterRepeatable(job: ScheduledJob): Promise<void> {
    if (!job.cron) return;
    await this.schedulerQueue.removeRepeatable(
      FIRE_JOB_NAME,
      { pattern: job.cron.trim() },
      `schedule-${job.id}`
    );
  }

  async close(): Promise<void> {
    await this.schedulerQueue.close();
    await this.taskQueue.close();
  }
}

export class SchedulerValidationError extends Error {
  constructor(
    readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "SchedulerValidationError";
  }
}

export class SchedulerNotFoundError extends Error {
  constructor(readonly scheduleId: string) {
    super(`Schedule not found: ${scheduleId}`);
    this.name = "SchedulerNotFoundError";
  }
}