import type { ToolActionRequest, ToolActionResponse } from "@open-muse/shared";
import { randomUUID } from "node:crypto";

function spendLimitCents(): number {
  return Number(process.env.OPEN_MUSE_SPEND_LIMIT_CENTS ?? 50_000);
}

export function evaluatePolicy(
  req: ToolActionRequest,
  ctx: { offlineMode: boolean; auditLogId: string }
): ToolActionResponse {
  const SPEND_LIMIT_CENTS = spendLimitCents();
  const base = {
    requestId: req.requestId,
    auditLogId: ctx.auditLogId,
  };

  if (req.toolId === "credential_access") {
    return {
      ...base,
      decision: "DENY",
      denialReason: "Credential store is not callable by the reasoning agent",
    };
  }

  if (ctx.offlineMode && req.requiredCapabilities.some((c) => c.startsWith("network:"))) {
    return {
      ...base,
      decision: "DENY",
      denialReason: "Offline mode: network capabilities disabled",
    };
  }

  if (req.actionType === "shell_exec" || req.toolId === "bash") {
    return {
      ...base,
      decision: "DENY",
      denialReason: "Shell execution is not permitted for the primary agent",
    };
  }

  const spendCents = Number(req.parameters.spendCents ?? req.parameters.totalCents ?? 0);
  if (spendCents > SPEND_LIMIT_CENTS) {
    return {
      ...base,
      decision: "DENY",
      denialReason: `Spend ${spendCents} cents exceeds limit ${SPEND_LIMIT_CENTS}`,
    };
  }

  if (
    req.actionType === "commerce_purchase" ||
    req.requiredCapabilities.includes("commerce:purchase")
  ) {
    if (spendCents > 0 && spendCents <= SPEND_LIMIT_CENTS) {
      return {
        ...base,
        decision: "REQUIRE_APPROVAL",
        approvalId: randomUUID(),
      };
    }
  }

  if (req.dataSensitivity === "secret" || req.dataSensitivity === "highly_sensitive") {
    return {
      ...base,
      decision: "REQUIRE_APPROVAL",
      approvalId: randomUUID(),
    };
  }

  if (
    req.actionType === "http_get" ||
    req.actionType === "browser_navigate" ||
    req.toolId === "openmuse_browser"
  ) {
    const target = req.targetResource;
    if (target.startsWith("file:") || target.startsWith("javascript:")) {
      return { ...base, decision: "DENY", denialReason: "Blocked URL scheme" };
    }
    if (target.startsWith("http")) {
      try {
        const u = new URL(target);
        const host = u.hostname.toLowerCase();
        if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".internal")) {
          return {
            ...base,
            decision: "DENY",
            denialReason: "Navigation to local/internal hosts is not permitted",
          };
        }
        if (u.protocol !== "http:" && u.protocol !== "https:") {
          return { ...base, decision: "DENY", denialReason: "Invalid URL scheme" };
        }
      } catch {
        return { ...base, decision: "DENY", denialReason: "Malformed URL" };
      }
    }
  }

  const constraints =
    req.actionType === "http_get"
      ? { maxResponseBytes: 32_768, method: "GET" }
      : undefined;

  return {
    ...base,
    decision: constraints ? "ALLOW_WITH_CONSTRAINTS" : "ALLOW",
    constraints,
  };
}