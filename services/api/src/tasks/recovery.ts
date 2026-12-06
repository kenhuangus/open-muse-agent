import type { Queue } from "bullmq";
import type { TaskJobData } from "../workers/task-worker.js";
import { TaskRepository } from "./task-repository.js";

const RESUMABLE_STATES = ["RUNNING", "READY", "RETRYING", "PLANNING"] as const;

/** Re-queue interrupted tasks after API restart (FP-03). Uses stable jobId to avoid duplicates. */
export async function recoverInterruptedTasks(deps: {
  tasks: TaskRepository;
  taskQueue: Queue<TaskJobData>;
  ownerId: string;
}): Promise<number> {
  const stuck = await deps.tasks.listByStates(deps.ownerId, [...RESUMABLE_STATES]);
  let enqueued = 0;
  for (const task of stuck) {
    const jobId = `task-${task.id}`;
    const existing = await deps.taskQueue.getJob(jobId);
    if (existing) {
      const state = await existing.getState();
      if (state === "active" || state === "waiting" || state === "delayed") continue;
    }
    await deps.tasks.updateState(task.id, deps.ownerId, { state: "READY" });
    await deps.taskQueue.add(
      "execute",
      { taskId: task.id, ownerId: deps.ownerId },
      { jobId, removeOnComplete: 100, removeOnFail: 200 }
    );
    enqueued += 1;
  }
  return enqueued;
}