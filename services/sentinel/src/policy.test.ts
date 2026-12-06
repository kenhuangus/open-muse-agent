import { describe, expect, it } from "vitest";
import { evaluatePolicy } from "./policy.js";
import type { ToolActionRequest } from "@open-muse/shared";

function baseReq(overrides: Partial<ToolActionRequest>): ToolActionRequest {
  return {
    requestId: "r1",
    timestamp: new Date().toISOString(),
    agentId: "agent",
    userId: "user",
    toolId: "t",
    actionType: "http_get",
    targetResource: "https://example.com",
    parameters: {},
    requiredCapabilities: ["network:http"],
    dataSensitivity: "internal",
    potentialSideEffects: [],
    ...overrides,
  };
}

describe("sentinel policy", () => {
  it("denies credential access", () => {
    const r = evaluatePolicy(
      baseReq({ toolId: "credential_access", actionType: "read_secret" }),
      { offlineMode: false, auditLogId: "a1" }
    );
    expect(r.decision).toBe("DENY");
  });

  it("denies shell", () => {
    const r = evaluatePolicy(baseReq({ toolId: "bash", actionType: "shell_exec" }), {
      offlineMode: false,
      auditLogId: "a1",
    });
    expect(r.decision).toBe("DENY");
  });

  it("blocks network in offline mode", () => {
    const r = evaluatePolicy(baseReq({}), { offlineMode: true, auditLogId: "a1" });
    expect(r.decision).toBe("DENY");
  });

  it("requires approval for commerce", () => {
    const r = evaluatePolicy(
      baseReq({
        actionType: "commerce_purchase",
        requiredCapabilities: ["commerce:purchase"],
        parameters: { spendCents: 1000 },
      }),
      { offlineMode: false, auditLogId: "a1" }
    );
    expect(r.decision).toBe("REQUIRE_APPROVAL");
  });
});