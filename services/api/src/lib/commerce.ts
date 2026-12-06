import { randomUUID } from "node:crypto";
import { evaluatePolicy } from "@open-muse/sentinel/policy";
import type { ToolActionRequest, ToolActionResponse } from "@open-muse/shared";

export type PurchaseResult =
  | { ok: true; orderId: string; decision: ToolActionResponse["decision"]; approvalId?: string }
  | { ok: false; decision: "DENY"; denialReason: string };

export function evaluatePurchase(spendCents: number, merchant = "test-merchant"): PurchaseResult {
  const req: ToolActionRequest = {
    requestId: randomUUID(),
    timestamp: new Date().toISOString(),
    agentId: "commerce-sandbox",
    userId: "owner",
    toolId: "commerce_checkout",
    actionType: "commerce_purchase",
    targetResource: `merchant://${merchant}`,
    parameters: { spendCents, merchant },
    requiredCapabilities: ["commerce:purchase"],
    dataSensitivity: "personal",
    potentialSideEffects: ["charge_card"],
  };
  const res = evaluatePolicy(req, { offlineMode: false, auditLogId: randomUUID() });
  if (res.decision === "DENY") {
    return { ok: false, decision: "DENY", denialReason: res.denialReason ?? "denied" };
  }
  return {
    ok: true,
    orderId: randomUUID(),
    decision: res.decision,
    approvalId: res.approvalId,
  };
}
