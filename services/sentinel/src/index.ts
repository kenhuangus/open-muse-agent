import Fastify from "fastify";
import cors from "@fastify/cors";
import type { ToolActionRequest, ToolActionResponse } from "@open-muse/shared";
import { evaluatePolicy } from "./policy.js";
import { randomUUID } from "node:crypto";

const port = Number(process.env.SENTINEL_PORT ?? 8788);
const emergencyStop = process.env.OPEN_MUSE_EMERGENCY_STOP === "true";
const offlineMode = process.env.OPEN_MUSE_OFFLINE_MODE === "true";

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });

app.get("/health", async () => ({
  ok: true,
  service: "open-muse-sentinel",
  emergencyStop,
  offlineMode,
}));

app.post<{ Body: ToolActionRequest }>("/v1/evaluate", async (req) => {
  const body = req.body;
  const auditLogId = randomUUID();
  if (emergencyStop) {
    const res: ToolActionResponse = {
      requestId: body.requestId,
      decision: "DENY",
      denialReason: "Emergency stop active",
      auditLogId,
    };
    req.log.warn({ auditLogId, tool: body.toolId }, "emergency_stop_deny");
    return res;
  }
  const res = evaluatePolicy(body, { offlineMode, auditLogId });
  req.log.info({ auditLogId, decision: res.decision, tool: body.toolId }, "policy_eval");
  return res;
});

await app.listen({ port, host: "0.0.0.0" });
console.log(`Open-Muse Sentinel listening on :${port}`);