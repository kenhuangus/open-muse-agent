import { execSync } from "node:child_process";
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
}