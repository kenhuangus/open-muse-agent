import { describe, it, expect } from "vitest";
import { evaluatePolicy } from "../../services/sentinel/src/policy.js";
import { randomUUID } from "node:crypto";

const browserBase =
  process.env.OPEN_MUSE_BROWSER_URL ??
  process.env.BROWSER_SERVICE_URL ??
  "http://127.0.0.1:8790";

const browserUp = await fetch(`${browserBase}/health`)
  .then((r) => r.ok)
  .catch(() => false);

describe("Phase B — browser tool", () => {
  it("Sentinel denies file: navigation (B5)", () => {
    const r = evaluatePolicy(
      {
        requestId: randomUUID(),
        timestamp: new Date().toISOString(),
        agentId: "agent",
        userId: "user",
        toolId: "openmuse_browser",
        actionType: "browser_navigate",
        targetResource: "file:///etc/passwd",
        parameters: {},
        requiredCapabilities: ["browser:automation"],
        dataSensitivity: "internal",
        potentialSideEffects: ["network_egress"],
      },
      { offlineMode: false, auditLogId: "b5" }
    );
    expect(r.decision).toBe("DENY");
  });
});

describe.skipIf(!browserUp)("Browser service live", () => {
  it("health and session create", async () => {
    const health = await fetch(`${browserBase}/health`);
    expect(health.ok).toBe(true);
    const session = await fetch(`${browserBase}/v1/session`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: "integration-test" }),
    });
    expect(session.ok).toBe(true);
    const body = (await session.json()) as { sessionId: string };
    expect(body.sessionId).toMatch(/^[0-9a-f-]{36}$/i);
  });
});