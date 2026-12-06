/** Logical Redis queue id (prefix:name) used in docs and events. */
export const TASK_QUEUE_ID = "open-muse:tasks";
export const SCHEDULER_QUEUE_ID = "open-muse:scheduler";

/** BullMQ queue names (colon goes in prefix, not the name). */
export const BULLMQ_PREFIX = "open-muse";
export const TASK_QUEUE = "tasks";
export const SCHEDULER_QUEUE = "scheduler";
export const FIRE_JOB_NAME = "fire";

import type { Redis } from "ioredis";

export function resolveBullmqPrefix(): string {
  if (process.env.OPEN_MUSE_E2E === "1" || process.env.OPEN_MUST_E2E === "1") {
    return "open-muse-e2e";
  }
  const fromEnv = process.env.OPEN_MUSE_BULLMQ_PREFIX ?? process.env.OPEN_MUST_BULLMQ_PREFIX;
  return fromEnv?.trim() || BULLMQ_PREFIX;
}

export function bullmqOpts(redis: Redis) {
  return { connection: redis, prefix: resolveBullmqPrefix() };
}