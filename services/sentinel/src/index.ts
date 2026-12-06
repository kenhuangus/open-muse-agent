import Fastify from "fastify";
import cors from "@fastify/cors";
import type { ToolActionRequest, ToolActionResponse } from "@open-muse/shared";
import { evaluatePolicy } from "./policy.js";
import { defaultAuditSink } from "./audit.js";
import { randomUUID } from "node:crypto";

const port = Number(process.env.SENTINEL_PORT ?? 8788);
const envEmergencyStop = process.env.OPEN_MUSE_EMERGENCY_STOP === "true";
const envOfflineMode = process.env.OPEN_MUSE_OFFLINE_MODE === "true";

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });

app.get("/health", async () => ({
  ok: true,
  service: "open-muse-sentinel",
  emergencyStop: envEmergencyStop,
  offlineMode: envOfflineMode,
}));

app.get("/v1/audit", async (req) => {
  const q = req.query as { limit?: string };
  const limit = Math.min(Number(q.limit ?? 50), 200);
  return { entries: await defaultAuditSink.list(limit) };
});

type EvaluateBody = {
  request?: ToolActionRequest;
  runtime?: { emergencyStop?: boolean; offlineMode?: boolean };
} & ToolActionRequest;

async function recordAudit(
  toolReq: ToolActionRequest,
  res: ToolActionResponse
): Promise<void> {
  await defaultAuditSink.append({
    id: res.auditLogId,
    requestId: toolReq.requestId,
    toolId: toolReq.toolId,
    actionType: toolReq.actionType,
    decision: res.decision,
    denialReason: res.denialReason,
    targetResource: toolReq.targetResource,
    createdAt: new Date().toISOString(),
  });
}

app.post<{ Body: EvaluateBody }>("/v1/evaluate", async (req) => {
  const body = req.body;
  const toolReq: ToolActionRequest = body.request ?? body;
  const runtime = body.request ? body.runtime : undefined;
  const auditLogId = randomUUID();
  const emergencyStop = envEmergencyStop || runtime?.emergencyStop === true;
  const offlineMode = envOfflineMode || runtime?.offlineMode === true;

  if (emergencyStop) {
    const res: ToolActionResponse = {
      requestId: toolReq.requestId,
      decision: "DENY",
      denialReason: "Emergency stop active",
      auditLogId,
    };
    await recordAudit(toolReq, res);
    req.log.warn({ auditLogId, tool: toolReq.toolId }, "emergency_stop_deny");
    return res;
  }
  const res = evaluatePolicy(toolReq, { offlineMode, auditLogId });
  await recordAudit(toolReq, res);
  req.log.info({ auditLogId, decision: res.decision, tool: toolReq.toolId }, "policy_eval");
  return res;
});

await app.listen({ port, host: "0.0.0.0" });
console.log(`Open-Muse Sentinel listening on :${port}`);