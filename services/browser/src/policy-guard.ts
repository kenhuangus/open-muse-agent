import type { ToolActionResponse } from "@open-muse/shared";
import type { SentinelEvaluateFn } from "./sentinel-client.js";

export type PolicyBlock =
  | { ok: true; response: ToolActionResponse }
  | { ok: false; statusCode: number; body: Record<string, unknown> };

export async function guardWithSentinel(
  evaluate: SentinelEvaluateFn,
  request: Parameters<SentinelEvaluateFn>[0]
): Promise<PolicyBlock> {
  const response = await evaluate(request);
  if (response.decision === "DENY") {
    return {
      ok: false,
      statusCode: 403,
      body: {
        error: "policy_denied",
        decision: response.decision,
        denialReason: response.denialReason,
        requestId: response.requestId,
        auditLogId: response.auditLogId,
      },
    };
  }
  if (response.decision === "REQUIRE_APPROVAL") {
    return {
      ok: false,
      statusCode: 403,
      body: {
        error: "approval_required",
        decision: response.decision,
        approvalId: response.approvalId,
        requestId: response.requestId,
        auditLogId: response.auditLogId,
      },
    };
  }
  return { ok: true, response };
}