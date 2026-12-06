import { describe, expect, it, vi } from "vitest";
import { recoverInterruptedTasks } from "../../services/api/src/tasks/recovery.js";
import type { AgentTask } from "@open-muse/shared";

function fakeTask(id: string): AgentTask {
  const now = new Date().toISOString();
  return {
    id,
    ownerId: "owner",
    title: "t",
    objective: "o",
    state: "RUNNING",
    priority: 0,
    authorizationScope: [],
    plan: [],
    toolHistory: [],
    intermediateResults: {},
    createdAt: now,
    updatedAt: now,
    lastCheckpointSequence: 0,
  };
}

describe("recoverInterruptedTasks", () => {
  it("skips enqueue when job is already waiting", async () => {
    const tasks = {
      listByStates: vi.fn().mockResolvedValue([fakeTask("a")]),
      updateState: vi.fn().mockResolvedValue(null),
    };
    const taskQueue = {
      getJob: vi.fn().mockResolvedValue({
        getState: async () => "waiting",
      }),
      add: vi.fn(),
    };
    const n = await recoverInterruptedTasks({
      tasks: tasks as never,
      taskQueue: taskQueue as never,
      ownerId: "owner",
    });
    expect(n).toBe(0);
    expect(taskQueue.add).not.toHaveBeenCalled();
  });

  it("re-queues stuck tasks with stable jobId", async () => {
    const tasks = {
      listByStates: vi.fn().mockResolvedValue([fakeTask("b")]),
      updateState: vi.fn().mockResolvedValue(fakeTask("b")),
    };
    const taskQueue = {
      getJob: vi.fn().mockResolvedValue(null),
      add: vi.fn().mockResolvedValue(undefined),
    };
    const n = await recoverInterruptedTasks({
      tasks: tasks as never,
      taskQueue: taskQueue as never,
      ownerId: "owner",
    });
    expect(n).toBe(1);
    expect(taskQueue.add).toHaveBeenCalledWith(
      "execute",
      { taskId: "b", ownerId: "owner" },
      expect.objectContaining({ jobId: "task-b" })
    );
  });
});