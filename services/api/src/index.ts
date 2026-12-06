import { loadRepoEnv } from "./load-env.js";
loadRepoEnv();

import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import pg from "pg";
import { Redis } from "ioredis";
import { Queue } from "bullmq";
import { z } from "zod";
import { parseMemoryCreateBody } from "./schemas/memory.js";
import { loadConfig } from "./config.js";
import { MemoryService } from "@open-muse/memory";
import { TaskRepository } from "./tasks/task-repository.js";
import { recoverInterruptedTasks } from "./tasks/recovery.js";
import { EventBus } from "./lib/event-bus.js";
import { startTaskWorker, type TaskJobData } from "./workers/task-worker.js";
import {
  SchedulerService,
  startSchedulerWorker,
  bullmqOpts,
  TASK_QUEUE as TASK_QUEUE_NAME,
} from "@open-muse/scheduler";
import { registerSchedulerRoutes } from "./routes/scheduler.js";
import { registerApprovalRoutes } from "./routes/approvals.js";
import { registerAgentRoutes } from "./routes/agent.js";
import { corsOriginDelegate } from "./cors.js";
import { probeLlmHealth } from "./lib/llm-probe.js";
import { PRODUCT_NAME } from "@open-muse/shared";
import { createSentinelClient } from "./lib/sentinel-client.js";
import { SystemFlags } from "./lib/system-flags.js";
import { registerConnectorRoutes } from "./routes/connectors.js";
import { registerBrowserRoutes } from "./routes/browser.js";
import { registerArtifactRoutes } from "./routes/artifacts.js";
import { registerSkillRoutes } from "./routes/skills.js";
import { registerConnectorSandboxRoutes } from "./routes/connector-sandbox.js";
import { registerCredentialRoutes } from "./routes/credentials.js";
import { registerBackupRoutes } from "./routes/backup.js";
import { registerDevAuthRoutes } from "./routes/dev-auth.js";
import { registerPhaseDRoutes } from "./routes/phase-d.js";
import { CredentialVault } from "@open-muse/credentials";
import { PgCredentialStore } from "./lib/pg-credential-store.js";
import { incCounter, renderPrometheus } from "./lib/metrics.js";

const config = loadConfig();
const pool = new pg.Pool({ connectionString: config.databaseUrl });
const redis = new Redis(config.redisUrl, { maxRetriesPerRequest: null });
const credentialVault = new CredentialVault(new PgCredentialStore(pool));
const memory = new MemoryService({
  pool,
  embeddingDimensions: config.embeddingDimensions,
});
const tasks = new TaskRepository(pool);
const events = new EventBus(redis);
const taskQueue = new Queue<TaskJobData>(TASK_QUEUE_NAME, bullmqOpts(redis));
const systemFlags = new SystemFlags(redis);

startTaskWorker({ config, pool, redis, systemFlags });
const recovered = await recoverInterruptedTasks({
  tasks,
  taskQueue,
  ownerId: config.defaultOwnerId,
});
if (recovered > 0) {
  console.info(`[open-muse-api] re-queued ${recovered} interrupted task(s)`);
}
const scheduler = new SchedulerService({ pool, redis, events, taskQueue });
await scheduler.syncAll();
startSchedulerWorker({ pool, redis });

const app = Fastify({ logger: true });
await app.register(cors, { origin: corsOriginDelegate(config) });
await app.register(websocket);

app.get("/health", async () => ({
  ok: true,
  service: "open-muse-api",
}));

app.get("/metrics", async (_req, reply) => {
  reply.type("text/plain; version=0.0.4; charset=utf-8");
  return renderPrometheus();
});

app.get("/api/v1/system/status", async () => {
  const llm = await probeLlmHealth({
    baseUrl: config.llmBaseUrl,
    apiKey: config.llmApiKey,
    configuredModelId: config.llmModelId,
  });
  const flags = await systemFlags.get();
  return {
    emergencyStop: flags.emergencyStop,
    offlineMode: flags.offlineMode,
    productName: PRODUCT_NAME,
    llm,
  };
});

const flagsPatchSchema = z.object({
  emergencyStop: z.boolean().optional(),
  offlineMode: z.boolean().optional(),
});

app.patch("/api/v1/system/flags", async (req, reply) => {
  const parsed = flagsPatchSchema.safeParse(req.body);
  if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
  if (
    parsed.data.emergencyStop === undefined &&
    parsed.data.offlineMode === undefined
  ) {
    return reply.status(400).send({ error: "no_fields" });
  }
  const flags = await systemFlags.set(parsed.data);
  if (flags.emergencyStop) {
    await events.publish({
      type: "system.emergency_stop",
      payload: { active: true },
      userId: config.defaultOwnerId,
    });
  }
  return flags;
});

const sentinelClient = createSentinelClient(config.sentinelUrl, systemFlags);
await registerAgentRoutes(app, {
  config,
  ownerId: config.defaultOwnerId,
  sentinel: sentinelClient,
  systemFlags,
  cwd: process.cwd(),
});

await registerApprovalRoutes(app, pool, config.defaultOwnerId);

app.get("/api/v1/tasks", async () => {
  return tasks.list(config.defaultOwnerId);
});

app.get<{ Params: { id: string } }>("/api/v1/tasks/:id", async (req, reply) => {
  const task = await tasks.get(req.params.id, config.defaultOwnerId);
  if (!task) return reply.status(404).send({ error: "not_found" });
  return task;
});

const createTaskSchema = z.object({
  title: z.string().min(1),
  objective: z.string().min(1),
  priority: z.number().optional(),
  runInBackground: z.boolean().optional(),
});

app.post("/api/v1/tasks", async (req, reply) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
  const task = await tasks.create({
    ownerId: config.defaultOwnerId,
    ...parsed.data,
  });
  await events.publish({
    type: "task.created",
    payload: { taskId: task.id },
    userId: config.defaultOwnerId,
    taskId: task.id,
  });
  if (parsed.data.runInBackground !== false) {
    await taskQueue.add(
      "execute",
      { taskId: task.id, ownerId: config.defaultOwnerId },
      { jobId: `task-${task.id}`, removeOnComplete: 100, removeOnFail: 200 }
    );
    await tasks.updateState(task.id, config.defaultOwnerId, { state: "READY" });
  }
  incCounter("open_muse_tasks_total", { event: "created" });
  return reply.status(201).send(task);
});

app.post<{ Params: { id: string } }>("/api/v1/tasks/:id/cancel", async (req, reply) => {
  const task = await tasks.updateState(req.params.id, config.defaultOwnerId, {
    state: "CANCELLED",
    completedAt: new Date().toISOString(),
  });
  if (!task) return reply.status(404).send({ error: "not_found" });
  return task;
});

app.post("/api/v1/memories", async (req, reply) => {
  const parsed = parseMemoryCreateBody(req.body);
  if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
  // FP-24: untrusted content cannot be stored as preference (quarantine).
  if (!parsed.data.trusted && parsed.data.kind === "preference") {
    return reply.status(400).send({
      error: "untrusted_preference_quarantined",
      message: "Untrusted sources cannot write preference memories",
    });
  }
  const record = await memory.create({
    ownerId: config.defaultOwnerId,
    kind: parsed.data.kind,
    namespace: parsed.data.namespace,
    content: parsed.data.content,
    metadata: {},
    source: {
      type: parsed.data.trusted ? "user" : "external",
      trusted: parsed.data.trusted,
    },
    confidence: parsed.data.trusted ? 0.95 : 0.4,
    sensitivity: parsed.data.sensitivity,
  });
  await events.publish({
    type: "memory.updated",
    payload: { memoryId: record.id },
    userId: config.defaultOwnerId,
  });
  return reply.status(201).send(record);
});

app.get("/api/v1/memories/search", async (req) => {
  const q = String((req.query as { q?: string }).q ?? "");
  const results = await memory.search(config.defaultOwnerId, { query: q, limit: 20 });
  return results;
});

app.delete<{ Params: { id: string } }>("/api/v1/memories/:id", async (req, reply) => {
  const ok = await memory.delete(req.params.id, config.defaultOwnerId);
  if (!ok) return reply.status(404).send({ error: "not_found" });
  return { deleted: true };
});

await registerSchedulerRoutes(app, { scheduler, defaultOwnerId: config.defaultOwnerId });
await registerConnectorRoutes(app, pool, config.defaultOwnerId);
await registerBrowserRoutes(app, {
  browserServiceUrl: config.browserServiceUrl,
  defaultOwnerId: config.defaultOwnerId,
});
await registerArtifactRoutes(app, {
  artifactPath: config.artifactPath,
  defaultOwnerId: config.defaultOwnerId,
});
await registerSkillRoutes(app, { skillsRoot: config.skillsPath });
await registerConnectorSandboxRoutes(app);
registerCredentialRoutes(app, {
  vault: credentialVault,
  defaultOwnerId: config.defaultOwnerId,
});
registerBackupRoutes(app, {
  pool,
  defaultOwnerId: config.defaultOwnerId,
  backupRoot: process.env.OPEN_MUSE_BACKUP_PATH ?? "./data/backups",
});
registerDevAuthRoutes(app);
registerPhaseDRoutes(app, {
  pool,
  defaultOwnerId: config.defaultOwnerId,
  artifactPath: config.artifactPath,
});

app.get("/api/v1/audit", async (req) => {
  const q = req.query as { limit?: string };
  const limit = Math.min(Number(q.limit ?? 50), 200);
  const root = config.sentinelUrl.replace(/\/$/, "");
  const res = await fetch(`${root}/v1/audit?limit=${limit}`);
  if (!res.ok) {
    return { entries: [], error: `sentinel_audit_${res.status}` };
  }
  return res.json();
});

app.register(async (f) => {
  f.get("/ws/events", { websocket: true }, (socket) => {
    const sub = events.subscribe((event) => {
      socket.send(JSON.stringify(event));
    });
    socket.on("close", () => sub.disconnect());
  });
});

await app.listen({ port: config.port, host: config.host });
app.log.info(`Open-Muse API listening on ${config.host}:${config.port}`);