import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type OpaInput = {
  toolId: string;
  actionType: string;
  targetResource: string;
  requiredCapabilities: string[];
  offlineMode: boolean;
  spendCents?: number;
};

export type OpaDecision = {
  allow: boolean;
  denyReasons: string[];
};

/** Path to co-located Rego policy (E2). */
export function opaPolicyPath(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "..", "opa", "policies", "open_muse.rego");
}

export function loadOpaRegoSource(): string {
  return readFileSync(opaPolicyPath(), "utf8");
}

/**
 * In-process evaluator mirroring `open_muse.rego` for CI without an OPA binary.
 * Production can load the same .rego via an OPA sidecar.
 */
export function evaluateOpaBundle(input: OpaInput): OpaDecision {
  const denyReasons: string[] = [];

  if (input.toolId === "credential_access") {
    denyReasons.push("Credential store is not callable by the reasoning agent");
  }
  if (input.toolId === "bash" || input.actionType === "shell_exec") {
    denyReasons.push("Shell execution is not permitted for the primary agent");
  }
  if (
    input.offlineMode &&
    input.requiredCapabilities.some((c) => c.startsWith("network:"))
  ) {
    denyReasons.push("Offline mode: network capabilities disabled");
  }
  if (input.targetResource.startsWith("file:")) {
    denyReasons.push("Blocked URL scheme");
  }
  if (input.targetResource.startsWith("http")) {
    try {
      const host = new URL(input.targetResource).hostname.toLowerCase();
      if (host === "localhost" || host === "127.0.0.1") {
        denyReasons.push("Navigation to local/internal hosts is not permitted");
      }
    } catch {
      denyReasons.push("Malformed URL");
    }
  }

  return { allow: denyReasons.length === 0, denyReasons };
}
