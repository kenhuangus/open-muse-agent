import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { OpenMuseAgentRuntime, type SentinelEvaluateFn } from "@open-muse/agent-runtime";
import type { AppConfig } from "../config.js";
import { probeLlmHealth, resolveModelId, fetchAvailableModelIds } from "../lib/llm-probe.js";
import type { SystemFlags } from "../lib/system-flags.js";

const chatSchema = z.object({
  message: z.string().min(1).max(32_000),
});

export async function registerAgentRoutes(
  app: FastifyInstance,
  deps: {
    config: AppConfig;
    ownerId: string;
    sentinel: SentinelEvaluateFn;
    systemFlags: SystemFlags;
    cwd: string;
  }
): Promise<void> {
  app.get("/api/v1/agent/llm", async () => {
    return probeLlmHealth({
      baseUrl: deps.config.llmBaseUrl,
      apiKey: deps.config.llmApiKey,
      configuredModelId: deps.config.llmModelId,
    });
  });

  app.post("/api/v1/agent/chat", async (req, reply) => {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());

    const flags = await deps.systemFlags.get();
    if (flags.emergencyStop) {
      return reply.status(503).send({
        error: "emergency_stop",
        message: "Emergency stop is active. Clear it in Settings before chatting.",
      });
    }

    if (process.env.OPEN_MUSE_E2E === "1" || process.env.OPEN_MUST_E2E === "1") {
      return {
        reply: `[E2E stub] Acknowledged: ${parsed.data.message}`,
        modelId: "e2e-stub",
        source: "spark" as const,
      };
    }

    const health = await probeLlmHealth({
      baseUrl: deps.config.llmBaseUrl,
      apiKey: deps.config.llmApiKey,
      configuredModelId: deps.config.llmModelId,
    });
    if (!health.reachable || !health.resolvedModelId) {
      return reply.status(503).send({
        error: "llm_unreachable",
        message:
          health.error ??
          `Inkling on Spark not reachable at ${health.baseUrl}. Set SPARK_LLM_BASE_URL or LLM_BASE_URL.`,
        llm: health,
      });
    }

    let modelId = health.resolvedModelId;
    if (modelId !== deps.config.llmModelId) {
      try {
        const ids = await fetchAvailableModelIds(deps.config.llmBaseUrl, deps.config.llmApiKey);
        modelId = resolveModelId(deps.config.llmModelId, ids) ?? modelId;
      } catch {
        /* use health.resolvedModelId */
      }
    }

    const runtime = new OpenMuseAgentRuntime({
      cwd: deps.cwd,
      agentDir: deps.config.piAgentDir,
      modelId,
      llmBaseUrl: deps.config.llmBaseUrl,
      llmApiKey: deps.config.llmApiKey,
      thinkingLevel: deps.config.llmThinkingLevel,
      sentinel: deps.sentinel,
      browserServiceUrl: deps.config.browserServiceUrl,
      userId: deps.ownerId,
      systemPromptSuffix: `You are Open-Muse on DGX Spark (Inkling via Pi). 
Answer the user directly and concisely. Use tools only when the message requires fetching a URL.`,
    });

    try {
      const result = await runtime.run(parsed.data.message);
      const text = result.text.trim() || "(No text in model response.)";
      return {
        reply: text,
        modelId,
        source: "spark" as const,
        toolCalls: result.toolHistory.length,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return reply.status(502).send({
        error: "agent_run_failed",
        message: msg,
        modelId,
        llm: health,
      });
    }
  });
}