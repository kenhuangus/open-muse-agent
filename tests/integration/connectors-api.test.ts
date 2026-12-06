import { describe, it, expect, beforeAll } from "vitest";
import pg from "pg";

const apiBase = process.env.OPEN_MUSE_API_URL ?? "http://127.0.0.1:8787";
const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://openmuse:openmuse@127.0.0.1:5433/open_muse_agent";

const apiReachable = await fetch(`${apiBase}/health`)
  .then((r) => r.ok)
  .catch(() => false);

async function connectorsTableReady(): Promise<boolean> {
  const pool = new pg.Pool({ connectionString: databaseUrl });
  try {
    await pool.query("SELECT 1 FROM connector_installations LIMIT 1");
    return true;
  } catch {
    return false;
  } finally {
    await pool.end();
  }
}

const connectorsReady = apiReachable && (await connectorsTableReady());

describe.skipIf(!connectorsReady)("FP-27 connector disable", () => {

  it("lists builtins and blocks test when disabled", async () => {
    const list = await fetch(`${apiBase}/api/v1/connectors`);
    expect(list.ok).toBe(true);
    const connectors = (await list.json()) as Array<{ id: string }>;
    const gmail = connectors.find((c) => c.id === "gmail");
    expect(gmail).toBeTruthy();
    if (!gmail) return;

    const disable = await fetch(`${apiBase}/api/v1/connectors/gmail/disable`, {
      method: "POST",
    });
    expect(disable.ok).toBe(true);

    const test = await fetch(`${apiBase}/api/v1/connectors/gmail/test`, { method: "POST" });
    expect(test.status).toBe(403);

    const enable = await fetch(`${apiBase}/api/v1/connectors/gmail/enable`, {
      method: "POST",
    });
    expect(enable.ok).toBe(true);
  });
});