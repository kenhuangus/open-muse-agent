import {
  createAgentSession,
  SessionManager,
  ModelRuntime,
  defineTool,
} from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import type { ToolActionRequest, ToolActionResponse } from "@open-muse/shared";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

export type SentinelEvaluateFn = (
  request: ToolActionRequest
) => Promise<ToolActionResponse>;

export interface AgentRuntimeConfig {
  cwd: string;
  agentDir?: string;
  modelId: string;
  llmBaseUrl: string;
  llmApiKey: string;
  thinkingLevel?: "minimal" | "low" | "medium" | "high" | "xhigh";
  sentinel: SentinelEvaluateFn;
  userId: string;
  agentId?: string;
  taskId?: string;
  systemPromptSuffix?: string;
}

export interface AgentRunResult {
  text: string;
  toolHistory: Array<{ toolId: string; summary: string }>;
}

const DEFAULT_SYSTEM_SUFFIX = `You are Open-Muse, a local personal agent. 
Use tools only when needed. Never request or echo secrets. 
External actions require policy approval when prompted.`;

const fetchSchema = Type.Object({
  url: Type.String({ description: "HTTPS or HTTP URL" }),
});

async function resolveModelRuntime(config: AgentRuntimeConfig): Promise<{
  modelRuntime: ModelRuntime;
  agentDir: string;
}> {
  const agentDir = config.agentDir ?? join(tmpdir(), "open-muse-pi-agent");
  await mkdir(agentDir, { recursive: true });
  if (!config.agentDir) {
    const modelsPath = join(agentDir, "models.json");
    await writeFile(
      modelsPath,
      JSON.stringify(
        {
          providers: {
            local: {
              baseUrl: config.llmBaseUrl.replace(/\/$/, ""),
              api: "openai-completions",
              apiKey: config.llmApiKey,
              models: [{ id: config.modelId }],
            },
          },
        },
        null,
        2
      ),
      "utf8"
    );
  }
  const modelRuntime = await ModelRuntime.create({
    modelsPath: join(agentDir, "models.json"),
    refreshOnCreate: false,
  });
  return { modelRuntime, agentDir };
}

export class OpenMuseAgentRuntime {
  constructor(private readonly config: AgentRuntimeConfig) {}

  async run(objective: string): Promise<AgentRunResult> {
    const sentinel = this.config.sentinel;
    const userId = this.config.userId;
    const agentId = this.config.agentId ?? "open-muse-primary";
    const taskId = this.config.taskId;

    const httpFetchTool = defineTool({
      name: "openmuse_http_fetch",
      label: "HTTP fetch",
      description:
        "Fetch a public HTTP URL (GET). Subject to Sentinel policy and offline mode.",
      parameters: fetchSchema,
      async execute(_toolCallId, params, signal, _onUpdate, _ctx) {
        const url = params.url;
        const request: ToolActionRequest = {
          requestId: randomUUID(),
          timestamp: new Date().toISOString(),
          agentId,
          userId,
          taskId,
          toolId: "openmuse_http_fetch",
          actionType: "http_get",
          targetResource: url,
          parameters: { url },
          requiredCapabilities: ["network:http"],
          dataSensitivity: "internal",
          potentialSideEffects: ["network_egress"],
        };
        const decision = await sentinel(request);
        if (decision.decision === "DENY") {
          return {
            content: [{ type: "text", text: decision.denialReason ?? "Denied by Sentinel" }],
            details: { kind: "denied" as const },
            isError: true,
          };
        }
        if (decision.decision === "REQUIRE_APPROVAL") {
          return {
            content: [{ type: "text", text: "Approval required before HTTP fetch" }],
            details: { kind: "approval" as const, approvalId: decision.approvalId },
            isError: true,
          };
        }
        try {
          const res = await fetch(url, {
            method: "GET",
            signal: signal ?? AbortSignal.timeout(30_000),
          });
          const body = await res.text();
          const snippet = body.slice(0, 32_000);
          return {
            content: [{ type: "text", text: `HTTP ${res.status}\n\n${snippet}` }],
            details: { kind: "ok" as const, status: res.status },
          };
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          return {
            content: [{ type: "text", text: msg }],
            details: { kind: "error" as const, error: msg },
            isError: true,
          };
        }
      },
    });

    const { modelRuntime, agentDir } = await resolveModelRuntime(this.config);
    const model = modelRuntime.getModel("local", this.config.modelId);
    if (!model) {
      throw new Error(
        `Local model ${this.config.modelId} not found. Check LLM_BASE_URL and models.json.`
      );
    }

    const { session } = await createAgentSession({
      cwd: this.config.cwd,
      agentDir,
      modelRuntime,
      model,
      thinkingLevel: this.config.thinkingLevel ?? "high",
      sessionManager: SessionManager.inMemory(),
      customTools: [httpFetchTool],
      noTools: "builtin",
    });

    const toolHistory: AgentRunResult["toolHistory"] = [];
    const unsub = session.subscribe((ev) => {
      if (ev.type === "tool_execution_end") {
        const summary =
          typeof ev.result === "string"
            ? ev.result.slice(0, 500)
            : JSON.stringify(ev.result).slice(0, 500);
        toolHistory.push({ toolId: ev.toolName, summary });
      }
    });

    const suffix = this.config.systemPromptSuffix ?? DEFAULT_SYSTEM_SUFFIX;
    try {
      await session.prompt(`${objective}\n\n---\n${suffix}`);
      return {
        text: session.getLastAssistantText() ?? "",
        toolHistory,
      };
    } finally {
      unsub();
      session.dispose();
    }
  }
}