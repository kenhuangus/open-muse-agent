import type { SensitivityLevel } from "./memory.js";

export type SentinelDecision =
  | "ALLOW"
  | "DENY"
  | "REQUIRE_APPROVAL"
  | "ALLOW_WITH_CONSTRAINTS";

export interface ToolActionRequest {
  requestId: string;
  timestamp: string;
  agentId: string;
  userId: string;
  taskId?: string;
  toolId: string;
  actionType: string;
  targetResource: string;
  parameters: Record<string, unknown>;
  requiredCapabilities: string[];
  dataSensitivity: SensitivityLevel;
  potentialSideEffects: string[];
}

export interface ToolActionResponse {
  requestId: string;
  decision: SentinelDecision;
  constraints?: Record<string, unknown>;
  denialReason?: string;
  approvalId?: string;
  auditLogId: string;
}

export interface UserApproval {
  id: string;
  userId: string;
  requestHash: string;
  action: ToolActionRequest;
  expiresAt: string;
  createdAt: string;
  consumed: boolean;
}