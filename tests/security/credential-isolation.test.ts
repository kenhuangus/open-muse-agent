import { describe, expect, it } from "vitest";
import { CredentialVault, MemoryCredentialStore } from "@open-muse/credentials";
import { evaluatePolicy } from "@open-muse/sentinel/policy";

describe("credential isolation (E1 / FP-22)", () => {
  it("agent-safe get never returns plaintext or ciphertext", async () => {
    const vault = new CredentialVault(new MemoryCredentialStore(), "test-master-key");
    const meta = await vault.storeSecret({
      ownerId: "kenhuang",
      connectorId: "gmail",
      label: "Gmail OAuth",
      secret: "sk-live-super-secret-token",
    });

    const agentView = await vault.agentSafeGet(meta.id);
    expect(agentView).toBeTruthy();
    expect(JSON.stringify(agentView)).not.toContain("sk-live-super-secret-token");
    expect(agentView).not.toHaveProperty("ciphertext");
    expect(agentView).not.toHaveProperty("secret");
    expect(agentView?.hasSecret).toBe(true);
  });

  it("Sentinel denies credential_access tool from the agent path", () => {
    const res = evaluatePolicy(
      {
        requestId: "r1",
        timestamp: new Date().toISOString(),
        agentId: "agent",
        userId: "kenhuang",
        toolId: "credential_access",
        actionType: "read_secret",
        parameters: { credentialId: "any" },
        targetResource: "credential://any",
        requiredCapabilities: ["credential:read"],
        dataSensitivity: "secret",
        potentialSideEffects: ["secret_exfil"],
      },
      { offlineMode: false, auditLogId: "audit-cred" }
    );
    expect(res.decision).toBe("DENY");
  });

  it("connector_runtime can reveal after encrypt-at-rest round trip", async () => {
    const vault = new CredentialVault(new MemoryCredentialStore(), "test-master-key");
    const meta = await vault.storeSecret({
      ownerId: "kenhuang",
      connectorId: "calendar",
      label: "Cal",
      secret: "refresh-token-xyz",
    });
    const plaintext = await vault.revealSecret(meta.id, { role: "connector_runtime" });
    expect(plaintext).toBe("refresh-token-xyz");
  });
});
