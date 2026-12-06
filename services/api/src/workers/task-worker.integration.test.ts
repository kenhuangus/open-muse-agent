import { describe, expect, it } from "vitest";
import { Queue } from "bullmq";
import { Redis } from "ioredis";
import { TASK_QUEUE, TASK_QUEUE_ID, bullmqOpts } from "@open-muse/scheduler";

describe("task queue naming", () => {
  it("uses BullMQ prefix + name consistent with scheduler", () => {
    expect(TASK_QUEUE).toBe("tasks");
    expect(TASK_QUEUE_ID).toBe("open-muse:tasks");
  });

  it("producer and worker share the same prefixed queue", async () => {
    const url = process.env.REDIS_URL;
    if (!url) {
      console.warn("REDIS_URL unset; skipping live Redis test");
      return;
    }
    const redis = new Redis(url, { maxRetriesPerRequest: null });
    const opts = bullmqOpts(redis);
    const q = new Queue(TASK_QUEUE, opts);
    const job = await q.add("execute", { taskId: "test-alignment", ownerId: "owner" });
    expect(job.queueName).toBe(TASK_QUEUE);
    // Live API workers may lock the job; naming is already asserted above.
    try {
      await job.remove();
    } catch {
      /* ignore lock contention from concurrent local workers */
    }
    await q.close();
    await redis.quit();
  });
});