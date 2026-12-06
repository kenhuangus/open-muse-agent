import type { TASK_STATES } from "../constants.js";

export type TaskState = (typeof TASK_STATES)[number];

export interface TaskPlanStep {
  id: string;
  description: string;
  tool?: string;
  status: "pending" | "running" | "done" | "skipped" | "failed";
  dependsOn?: string[];
}

export interface TaskCheckpoint {
  id: string;
  taskId: string;
  createdAt: string;
  state: TaskState;
  plan: TaskPlanStep[];
  toolHistory: ToolExecutionRecord[];
  intermediateResults: Record<string, unknown>;
  sequence: number;
}

export interface ToolExecutionRecord {
  id: string;
  toolId: string;
  action: string;
  parameters: Record<string, unknown>;
  startedAt: string;
  completedAt?: string;
  success?: boolean;
  summary?: string;
  sentinelDecision?: SentinelDecisionRef;
}

export interface SentinelDecisionRef {
  decision: "ALLOW" | "DENY" | "REQUIRE_APPROVAL" | "ALLOW_WITH_CONSTRAINTS";
  requestId: string;
}

export interface AgentTask {
  id: string;
  ownerId: string;
  title: string;
  objective: string;
  state: TaskState;
  priority: number;
  authorizationScope: string[];
  executionBudget?: {
    maxToolCalls?: number;
    maxDurationMs?: number;
    maxSpendCents?: number;
  };
  plan: TaskPlanStep[];
  toolHistory: ToolExecutionRecord[];
  intermediateResults: Record<string, unknown>;
  completionCriteria?: string;
  outcome?: string;
  parentTaskId?: string;
  workerAgentRole?: string;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
  lastCheckpointSequence: number;
}