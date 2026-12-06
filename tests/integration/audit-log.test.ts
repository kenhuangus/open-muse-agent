import { beforeEach, describe, expect, it } from "vitest";
import { evaluatePolicy } from "@open-muse/sentinel/policy";
import { defaultAuditSink, type AuditEntry } from "@open-muse/sentinel/audit";
import { randomUUID } from "node:crypto";

async function evaluateAndAudit(toolId: string, actionType: string, target = "https://example.com") {
  const auditLogId = randomUUID();
  const req = {
    requestId: randomUUID(),
    timestamp: new Date().toISOString(),
    agentId: "agent",
    userId: "kenhuang",
    toolId,
    actionType,
    parameters: {},
    targetResource: target,
    requiredCapabilities: ["network:egress"] as string[],
    dataSensitivity: "personal" as const,
    potentialSideEffects: [] as string[],
  };
  const res = evaluatePolicy(req, { offlineMode: false, auditLogId });
  const entry: AuditEntry = {
    id: res.auditLogId,
    requestId: req.requestId,
    toolId: req.toolId,
    actionType: req.actionType,
    decision: res.decision,
    denialReason: res.denialReason,
    targetResource: req.targetResource,
    createdAt: new Date().toISOString(),
  };
  await defaultAuditSink.append(entry);
  return { res, entry };
}

describe("audit log (E3)", () => {
  beforeEach(() => {
    defaultAuditSink.clear();
  });

  it("records an audit row for every ALLOW (and ALLOW_WITH_CONSTRAINTS)", async () => {
    const { res, entry } = await evaluateAndAudit("http_get", "http_get");
    expect(["ALLOW", "ALLOW_WITH_CONSTRAINTS"]).toContain(res.decision);

    const entries = await defaultAuditSink.list(50);
    const hit = entries.find((e) => e.id === entry.id);
    expect(hit).toBeTruthy();
    expect(hit?.decision).toBe(res.decision);
    expect(hit?.toolId).toBe("http_get");
  });

  it("records DENY decisions with reason", async () => {
    const { res, entry } = await evaluateAndAudit(
      "credential_access",
      "read_secret",
      "credential://x"
    );
    expect(res.decision).toBe("DENY");
    const entries = await defaultAuditSink.list(50);
    const hit = entries.find((e) => e.id === entry.id);
    expect(hit?.denialReason).toMatch(/Credential/i);
  });
});
