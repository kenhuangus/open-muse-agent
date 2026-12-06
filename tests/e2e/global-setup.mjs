import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";
import pg from "pg";

const repoRoot = process.cwd();
const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://openmuse:openmuse@127.0.0.1:5433/open_muse_agent";

async function waitForPostgres(maxAttempts = 90) {
  const pool = new pg.Pool({ connectionString: databaseUrl });
  try {
    for (let i = 0; i < maxAttempts; i++) {
      try {
        await pool.query("SELECT 1");
        return;
      } catch {
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
    throw new Error("Postgres not reachable for E2E");
  } finally {
    await pool.end();
  }
}

export default async function globalSetup() {
  if (process.env.OPEN_MUSE_E2E_SKIP_DOCKER !== "1") {
    try {
      execSync(
        "docker compose -f infrastructure/docker/docker-compose.yml up -d postgres redis",
        { cwd: repoRoot, stdio: "inherit" }
      );
      await new Promise((r) => setTimeout(r, 5000));
    } catch (e) {
      console.warn("[e2e] docker compose skipped:", e);
    }
  }

  await waitForPostgres();
  execSync("pnpm db:migrate", {
    cwd: repoRoot,
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: databaseUrl },
  });

  const apiPort = process.env.OPEN_MUSE_E2E_API_PORT ?? "8791";
  const webPort = process.env.OPEN_MUSE_E2E_WEB_PORT ?? "3002";
  const sentinelPort = process.env.OPEN_MUSE_E2E_SENTINEL_PORT ?? "8792";
  const webEnv = {
    ...process.env,
    OPEN_MUSE_WEB_DIST_DIR: ".next-e2e",
    OPEN_MUSE_API_URL: `http://127.0.0.1:${apiPort}`,
    OPEN_MUSE_SENTINEL_URL: `http://127.0.0.1:${sentinelPort}`,
    NEXT_PUBLIC_OPEN_MUSE_API_URL: `http://127.0.0.1:${apiPort}`,
    NEXT_PUBLIC_SENTINEL_URL: `http://127.0.0.1:${sentinelPort}`,
  };
  execSync("pnpm --filter @open-muse/api build", { cwd: repoRoot, stdio: "inherit" });
  execSync("pnpm --filter @open-muse/sentinel build", { cwd: repoRoot, stdio: "inherit" });
  const webNextDir = path.join(repoRoot, "apps", "web", ".next-e2e");
  rmSync(webNextDir, { recursive: true, force: true });
  execSync("pnpm --filter @open-muse/web exec next build", {
    cwd: repoRoot,
    stdio: "inherit",
    env: webEnv,
  });
}