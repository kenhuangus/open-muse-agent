import { describe, expect, it, vi, beforeEach } from "vitest";
import { SchedulerService, SchedulerValidationError } from "./scheduler-service.js";
function mockPool(): { query: ReturnType<typeof vi.fn>; pool: { query: ReturnType<typeof vi.fn> } } {
  const query = vi.fn();
  return { query, pool: { query } };
}

describe("SchedulerService.create", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects missing cron and naturalSchedule", async () => {
    const { pool } = mockPool();
    const redis = { duplicate: vi.fn() } as never;
    const events = { publish: vi.fn() } as never;
    const queues = {
      schedulerQueue: { add: vi.fn(), removeRepeatable: vi.fn(), close: vi.fn() },
      taskQueue: { add: vi.fn(), close: vi.fn() },
    };
    const service = new SchedulerService({
      pool: pool as never,
      redis,
      events,
      schedulerQueue: queues.schedulerQueue as never,
      taskQueue: queues.taskQueue as never,
    });

    await expect(
      service.create({
        ownerId: "owner",
        name: "x",
        payload: { title: "t", objective: "o" },
      })
    ).rejects.toBeInstanceOf(SchedulerValidationError);
  });

  it("rejects invalid cron", async () => {
    const { pool } = mockPool();
    const redis = { duplicate: vi.fn() } as never;
    const events = { publish: vi.fn() } as never;
    const queues = {
      schedulerQueue: { add: vi.fn(), removeRepeatable: vi.fn(), close: vi.fn() },
      taskQueue: { add: vi.fn(), close: vi.fn() },
    };
    const service = new SchedulerService({
      pool: pool as never,
      redis,
      events,
      schedulerQueue: queues.schedulerQueue as never,
      taskQueue: queues.taskQueue as never,
    });

    await expect(
      service.create({
        ownerId: "owner",
        name: "x",
        cron: "bad cron",
        payload: { title: "t", objective: "o" },
      })
    ).rejects.toMatchObject({ code: "invalid_cron" });
  });
});

describe("SchedulerService naturalSchedule-only", () => {
  it("persists without cron when only naturalSchedule is provided", async () => {
    const { query, pool } = mockPool();
    const row = {
      id: "11111111-1111-1111-1111-111111111111",
      owner_id: "owner",
      name: "nl",
      cron: null,
      natural_schedule: "every Monday",
      payload: { title: "t", objective: "o" },
      enabled: true,
      last_run_at: null,
      next_run_at: null,
      created_at: new Date(),
    };
    query.mockResolvedValueOnce({ rowCount: 1 }).mockResolvedValueOnce({ rowCount: 1, rows: [row] });

    const redis = { maxRetriesPerRequest: null } as never;
    const events = { publish: vi.fn() } as never;
    const service = new SchedulerService({
      pool: pool as never,
      redis,
      events,
      schedulerQueue: { add: vi.fn(), removeRepeatable: vi.fn(), close: vi.fn() } as never,
      taskQueue: { add: vi.fn(), close: vi.fn() } as never,
    });

    const job = await service.create({
      ownerId: "owner",
      name: "nl",
      naturalSchedule: "every Monday",
      payload: { title: "t", objective: "o" },
    });

    expect(job.naturalSchedule).toBe("every Monday");
    expect(job.cron).toBeNull();
  });
});