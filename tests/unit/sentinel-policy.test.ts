import { describe, expect, it } from "vitest";
import { evaluatePolicy } from "@open-muse/sentinel/policy";
import type { ToolActionRequest } from "@open-muse/shared";

function baseReq(overrides: Partial<ToolActionRequest>): ToolActionRequest {
  return {
    requestId: "r1",
    timestamp: new Date().toISOString(),
    agentId: "agent",
    userId: "user",
    toolId: "openmuse_http_fetch",
    actionType: "http_get",
    targetResource: "https://example.com",
    parameters: {},
    requiredCapabilities: ["network:http"],
    dataSensitivity: "internal",
    potentialSideEffects: ["network_egress"],
    ...overrides,
  };
}

describe("@open-muse/sentinel/policy re-export", () => {
  it("exports evaluatePolicy and allows HTTP GET with constraints", () => {
    const r = evaluatePolicy(baseReq({}), {
      offlineMode: false,
      auditLogId: "audit-1",
    });
    expect(r.decision).toBe("ALLOW_WITH_CONSTRAINTS");
    expect(r.constraints?.method).toBe("GET");
  });

  it("denies network when offline", () => {
    const r = evaluatePolicy(baseReq({}), { offlineMode: true, auditLogId: "a2" });
    expect(r.decision).toBe("DENY");
  });
});