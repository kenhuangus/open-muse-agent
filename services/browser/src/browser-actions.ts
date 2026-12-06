import { randomUUID } from "node:crypto";
import type { ToolActionRequest } from "@open-muse/shared";

export const BROWSER_TOOL_ID = "openmuse_browser";

export interface AgentContextFields {
  requestId?: string;
  agentId: string;
  userId: string;
  taskId?: string;
}

export function buildNavigateRequest(
  ctx: AgentContextFields,
  url: string
): ToolActionRequest {
  return {
    requestId: ctx.requestId ?? randomUUID(),
    timestamp: new Date().toISOString(),
    agentId: ctx.agentId,
    userId: ctx.userId,
    taskId: ctx.taskId,
    toolId: BROWSER_TOOL_ID,
    actionType: "browser_navigate",
    targetResource: url,
    parameters: { url },
    requiredCapabilities: ["network:http", "browser:automation"],
    dataSensitivity: "internal",
    potentialSideEffects: ["network_egress", "dom_mutation"],
  };
}

export function buildClickRequest(
  ctx: AgentContextFields,
  selector: string,
  pageUrl: string
): ToolActionRequest {
  return {
    requestId: ctx.requestId ?? randomUUID(),
    timestamp: new Date().toISOString(),
    agentId: ctx.agentId,
    userId: ctx.userId,
    taskId: ctx.taskId,
    toolId: BROWSER_TOOL_ID,
    actionType: "browser_click",
    targetResource: pageUrl,
    parameters: { selector },
    requiredCapabilities: ["browser:automation"],
    dataSensitivity: "internal",
    potentialSideEffects: ["dom_mutation"],
  };
}

export function buildTypeRequest(
  ctx: AgentContextFields,
  selector: string,
  text: string,
  pageUrl: string
): ToolActionRequest {
  return {
    requestId: ctx.requestId ?? randomUUID(),
    timestamp: new Date().toISOString(),
    agentId: ctx.agentId,
    userId: ctx.userId,
    taskId: ctx.taskId,
    toolId: BROWSER_TOOL_ID,
    actionType: "browser_type",
    targetResource: pageUrl,
    parameters: { selector, characterCount: text.length },
    requiredCapabilities: ["browser:automation"],
    dataSensitivity: "internal",
    potentialSideEffects: ["dom_mutation"],
  };
}