import { museEnv } from "./env.js";

export function loadConfig() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required");

  const must = (key: string) => `OPEN_MUST_${key}` as const;
  const muse = (key: string) => `OPEN_MUSE_${key}` as const;

  return {
    host: museEnv(muse("API_HOST"), must("API_HOST")) ?? "0.0.0.0",
    port: Number(museEnv(muse("API_PORT"), must("API_PORT")) ?? 8787),
    publicUrl: museEnv(muse("PUBLIC_URL"), must("PUBLIC_URL")) ?? "http://localhost:8787",
    webOrigin: museEnv(muse("WEB_ORIGIN"), must("WEB_ORIGIN")) ?? "http://localhost:3001",
    databaseUrl,
    redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
    sentinelUrl: process.env.SENTINEL_URL ?? "http://localhost:8788",
    browserServiceUrl:
      process.env.OPEN_MUSE_BROWSER_URL?.trim() ||
      process.env.BROWSER_SERVICE_URL?.trim() ||
      undefined,
    llmBaseUrl:
      process.env.SPARK_LLM_BASE_URL?.trim() ||
      process.env.LLM_BASE_URL ||
      "http://127.0.0.1:8080/v1",
    llmApiKey: process.env.LLM_API_KEY ?? "dummy",
    llmModelId: process.env.LLM_MODEL_ID ?? "inkling-2-mini-pi",
    llmThinkingLevel: (process.env.LLM_THINKING_LEVEL ?? "high") as
      | "minimal"
      | "low"
      | "medium"
      | "high"
      | "xhigh",
    piAgentDir: process.env.PI_AGENT_DIR || undefined,
    artifactPath: process.env.ARTIFACT_STORAGE_PATH ?? "./data/artifacts",
    skillsPath: process.env.OPEN_MUSE_SKILLS_PATH ?? "./data/skills",
    embeddingDimensions: Number(process.env.EMBEDDING_DIMENSIONS ?? 1024),
    defaultOwnerId:
      museEnv(muse("DEFAULT_OWNER_ID"), must("DEFAULT_OWNER_ID")) ?? "owner",
  };
}

export type AppConfig = ReturnType<typeof loadConfig>;