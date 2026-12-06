import { describe, expect, it } from "vitest";
import {
  probeLlmHealth,
} from "../../services/api/src/lib/llm-probe.js";

const runSpark =
  process.env.OPEN_MUSE_SPARK_TEST === "1" || process.env.OPEN_MUSE_LLM_INTEGRATION === "1";

const baseUrl =
  process.env.SPARK_LLM_BASE_URL?.trim() ||
  process.env.LLM_BASE_URL ||
  "http://127.0.0.1:8080/v1";
const apiKey = process.env.LLM_API_KEY ?? "dummy";
const modelId = process.env.LLM_MODEL_ID ?? "inkling-2-mini-pi";

describe.runIf(runSpark)("Spark Inkling (live)", () => {
  it("probes /v1/models on Spark LLM URL", async () => {
    const health = await probeLlmHealth({ baseUrl, apiKey, configuredModelId: modelId });
    expect(health.reachable, health.error).toBe(true);
    expect(health.resolvedModelId).toBeTruthy();
    expect(health.availableModelIds.length).toBeGreaterThan(0);
  }, 30_000);

  it("chat API returns a reply from Pi + Inkling", async () => {
    const api =
      process.env.OPEN_MUSE_API_URL?.replace(/\/$/, "") ?? "http://127.0.0.1:8787";
    const healthRes = await fetch(`${api}/api/v1/agent/llm`, { signal: AbortSignal.timeout(15_000) });
    expect(healthRes.ok).toBe(true);
    const llm = (await healthRes.json()) as { reachable: boolean };
    expect(llm.reachable).toBe(true);

    const res = await fetch(`${api}/api/v1/agent/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        message: "Reply with exactly one word: SPARK_OK",
      }),
      signal: AbortSignal.timeout(180_000),
    });
    const body = (await res.json()) as { reply?: string; message?: string; error?: string };
    if (!res.ok) {
      throw new Error(`${res.status} ${body.error ?? ""}: ${body.message ?? JSON.stringify(body)}`);
    }
    expect(body.reply).toBeTruthy();
    expect(String(body.reply).toUpperCase()).toContain("SPARK");
  }, 180_000);
});