import { Worker, type Job } from "bullmq";
import type { Redis } from "ioredis";
import type { Pool } from "pg";
import { OpenMuseAgentRuntime } from "@open-muse/agent-runtime";
import { MemoryService } from "@open-muse/memory";
import type { AppConfig } from "../config.js";
import { createSentinelClient } from "../lib/sentinel-client.js";
import { EventBus } from "../lib/event-bus.js";
import { TaskRepository } from "../tasks/task-repository.js";
import { writeArtifactMarkdown } from "../artifacts/store.js";
import { writeArtifactDocx, writeArtifactPdf } from "../artifacts/formats.js";
import { TASK_QUEUE, bullmqOpts } from "@open-muse/scheduler";
import { probeLlmHealth } from "../lib/llm-probe.js";
import type { SystemFlags } from "../lib/system-flags.js";

export interface TaskJobData {
  taskId: string;
  ownerId: string;
}

export function startTaskWorker(deps: {
  config: AppConfig;
  pool: Pool;
  redis: Redis;
  systemFlags: SystemFlags;
}): Worker<TaskJobData> {
  const tasks = new TaskRepository(deps.pool);
  const memory = new MemoryService({
    pool: deps.pool,
    embeddingDimensions: deps.config.embeddingDimensions,
  });
  const events = new EventBus(deps.redis);
  const sentinel = createSentinelClient(deps.config.sentinelUrl, deps.systemFlags);
  const runtimeCwd = process.cwd();

  return new Worker<TaskJobData>(
    TASK_QUEUE,
    async (job: Job<TaskJobData>) => {
      const { taskId, ownerId } = job.data;
      let task = await tasks.get(taskId, ownerId);
      if (!task) throw new Error(`Task not found: ${taskId}`);

      task = (await tasks.updateState(taskId, ownerId, {
        state: "RUNNING",
        startedAt: task.startedAt ?? new Date().toISOString(),
        plan: [
          {
            id: "plan-1",
            description: "Run Pi agent with Sentinel-gated tools",
            status: "running",
          },
        ],
      }))!;

      await events.publish({
        type: "task.updated",
        payload: { taskId, state: "RUNNING" },
        userId: ownerId,
        taskId,
      });
      await tasks.saveCheckpoint(task);

      const flags = await deps.systemFlags.get();
      if (flags.emergencyStop) {
        await tasks.updateState(taskId, ownerId, {
          state: "PAUSED",
          outcome: "Paused: emergency stop active",
        });
        await events.publish({
          type: "task.updated",
          payload: { taskId, state: "PAUSED", reason: "emergency_stop" },
          userId: ownerId,
          taskId,
        });
        return;
      }

      if (
        process.env.OPEN_MUSE_E2E === "1" ||
        process.env.OPEN_MUST_E2E === "1"
      ) {
        const stub = `[E2E stub] Completed objective: ${task.objective}`;
        const artifact = await writeArtifactMarkdown({
          basePath: deps.config.artifactPath,
          ownerId,
          taskId,
          title: `${task.title} — outcome`,
          markdown: `# ${task.title}\n\n${stub}\n`,
        });
        const pdf = await writeArtifactPdf({
          basePath: deps.config.artifactPath,
          ownerId,
          taskId,
          title: `${task.title} — PDF`,
          body: stub,
        });
        const docx = await writeArtifactDocx({
          basePath: deps.config.artifactPath,
          ownerId,
          taskId,
          title: `${task.title} — DOCX`,
          body: stub,
        });
        await tasks.updateState(taskId, ownerId, {
          state: "COMPLETED",
          plan: [{ id: "plan-1", description: "E2E stub run", status: "done" }],
          intermediateResults: {
            artifactId: artifact.id,
            pdfId: pdf.id,
            docxId: docx.id,
            e2e: true,
          },
          outcome: stub,
          completedAt: new Date().toISOString(),
        });
        await events.publish({
          type: "task.completed",
          payload: { taskId, artifactId: artifact.id, pdfId: pdf.id, docxId: docx.id, e2e: true },
          userId: ownerId,
          taskId,
        });
        return;
      }

      const llm = await probeLlmHealth({
        baseUrl: deps.config.llmBaseUrl,
        apiKey: deps.config.llmApiKey,
        configuredModelId: deps.config.llmModelId,
      });
      if (!llm.reachable || !llm.resolvedModelId) {
        throw new Error(
          llm.error ??
            `Spark LLM unreachable at ${deps.config.llmBaseUrl}. Set SPARK_LLM_BASE_URL.`
        );
      }

      const runtime = new OpenMuseAgentRuntime({
        cwd: runtimeCwd,
        agentDir: deps.config.piAgentDir,
        modelId: llm.resolvedModelId,
        llmBaseUrl: deps.config.llmBaseUrl,
        llmApiKey: deps.config.llmApiKey,
        thinkingLevel: deps.config.llmThinkingLevel,
        sentinel,
        browserServiceUrl: deps.config.browserServiceUrl,
        userId: ownerId,
        taskId,
      });

      try {
        const related = await memory.search(ownerId, {
          query: task.objective,
          kinds: ["semantic", "preference", "procedural"],
          limit: 5,
        });
        const memoryBlock =
          related.length > 0
            ? `\nRelevant memory:\n${related.map((r) => `- ${r.memory.content}`).join("\n")}`
            : "";

        const result = await runtime.run(`${task.objective}${memoryBlock}`);
        const artifact = await writeArtifactMarkdown({
          basePath: deps.config.artifactPath,
          ownerId,
          taskId,
          title: `${task.title} — outcome`,
          markdown: `# ${task.title}\n\n${result.text}\n`,
        });
        const pdf = await writeArtifactPdf({
          basePath: deps.config.artifactPath,
          ownerId,
          taskId,
          title: `${task.title} — PDF`,
          body: result.text,
        });
        const docx = await writeArtifactDocx({
          basePath: deps.config.artifactPath,
          ownerId,
          taskId,
          title: `${task.title} — DOCX`,
          body: result.text,
        });

        const completed = (await tasks.updateState(taskId, ownerId, {
          state: "COMPLETED",
          plan: [{ id: "plan-1", description: "Agent run", status: "done" }],
          toolHistory: result.toolHistory.map((t, i) => ({
            id: `th-${i}`,
            toolId: t.toolId,
            action: "execute",
            parameters: {},
            startedAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
            success: true,
            summary: t.summary,
          })),
          intermediateResults: {
            artifactId: artifact.id,
            pdfId: pdf.id,
            docxId: docx.id,
          },
          outcome: result.text.slice(0, 8000),
          completedAt: new Date().toISOString(),
        }))!;

        await tasks.saveCheckpoint(completed);
        await events.publish({
          type: "task.completed",
          payload: { taskId, artifactId: artifact.id, pdfId: pdf.id, docxId: docx.id },
          userId: ownerId,
          taskId,
        });
        await events.publish({
          type: "artifact.created",
          payload: { artifactId: artifact.id, taskId },
          userId: ownerId,
          taskId,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        await tasks.updateState(taskId, ownerId, {
          state: "FAILED",
          outcome: msg,
          completedAt: new Date().toISOString(),
        });
        await events.publish({
          type: "task.failed",
          payload: { taskId, error: msg },
          userId: ownerId,
          taskId,
        });
        throw err;
      }
    },
    bullmqOpts(deps.redis)
  );
}