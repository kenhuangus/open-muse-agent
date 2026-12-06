import Fastify from "fastify";
import cors from "@fastify/cors";
import type { ToolActionRequest, ToolActionResponse } from "@open-muse/shared";
import { evaluatePolicy } from "./policy.js";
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

type EvaluateBody = {
  request?: ToolActionRequest;
  runtime?: { emergencyStop?: boolean; offlineMode?: boolean };
} & ToolActionRequest;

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
    req.log.warn({ auditLogId, tool: toolReq.toolId }, "emergency_stop_deny");
    return res;
  }
  const res = evaluatePolicy(toolReq, { offlineMode, auditLogId });
  req.log.info({ auditLogId, decision: res.decision, tool: toolReq.toolId }, "policy_eval");
  return res;
});

await app.listen({ port, host: "0.0.0.0" });
console.log(`Open-Muse Sentinel listening on :${port}`);