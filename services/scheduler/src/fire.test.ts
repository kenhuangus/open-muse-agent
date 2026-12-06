import { describe, expect, it, vi } from "vitest";
import { fireScheduledJob } from "./fire.js";
import type { ScheduledJob } from "./types.js";

const baseJob: ScheduledJob = {
  id: "22222222-2222-2222-2222-222222222222",
  ownerId: "owner",
  name: "daily",
  cron: "0 9 * * *",
  naturalSchedule: null,
  payload: { title: "T", objective: "O", runInBackground: true },
  enabled: true,
  lastRunAt: null,
  nextRunAt: null,
  createdAt: new Date().toISOString(),
};

describe("fireScheduledJob", () => {
  it("creates task, publishes events, and enqueues worker job", async () => {
    const query = vi.fn().mockResolvedValue({ rowCount: 1 });
    const taskAdd = vi.fn().mockResolvedValue({});
    const publish = vi.fn().mockResolvedValue({});
    const markRun = vi.fn().mockResolvedValue(undefined);

    const result = await fireScheduledJob(
      {
        pool: { query } as never,
        taskQueue: { add: taskAdd } as never,
        events: { publish } as never,
        schedules: { markRun } as never,
      },
      baseJob
    );

    expect(result.taskId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(query).toHaveBeenCalledWith(expect.stringContaining("INSERT INTO agent_tasks"), expect.any(Array));
    expect(publish).toHaveBeenCalledWith(
      expect.objectContaining({ type: "scheduler.fired", taskId: result.taskId })
    );
    expect(publish).toHaveBeenCalledWith(
      expect.objectContaining({ type: "task.created", taskId: result.taskId })
    );
    expect(taskAdd).toHaveBeenCalledWith("execute", { taskId: result.taskId, ownerId: "owner" });
    expect(markRun).toHaveBeenCalled();
  });

  it("skips task queue when runInBackground is false", async () => {
    const query = vi.fn().mockResolvedValue({ rowCount: 1 });
    const taskAdd = vi.fn();
    const publish = vi.fn().mockResolvedValue({});

    await fireScheduledJob(
      {
        pool: { query } as never,
        taskQueue: { add: taskAdd } as never,
        events: { publish } as never,
        schedules: { markRun: vi.fn() } as never,
      },
      {
        ...baseJob,
        payload: { ...baseJob.payload, runInBackground: false },
      }
    );

    expect(taskAdd).not.toHaveBeenCalled();
  });
});