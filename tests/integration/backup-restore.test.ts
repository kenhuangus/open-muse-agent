import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import pg from "pg";
import { MemoryService } from "../../packages/memory/src/index.js";
import {
  createBackup,
  restoreBackup,
  wipeOwnerSubset,
} from "../../services/api/src/lib/backup.js";

const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://openmuse:openmuse@127.0.0.1:5433/open_muse_agent";

describe("backup restore (E4 / FP-30)", () => {
  let pool: pg.Pool;
  let backupRoot: string;
  const ownerId = `fp30-${Date.now()}`;
  const phrase = `Backup phrase ${Date.now()}`;

  beforeAll(async () => {
    pool = new pg.Pool({ connectionString: databaseUrl });
    backupRoot = await mkdtemp(join(tmpdir(), "open-muse-backup-"));
    const memory = new MemoryService({ pool, embeddingDimensions: 1024 });
    await memory.create({
      ownerId,
      kind: "preference",
      namespace: "personal",
      content: phrase,
      metadata: {},
      source: { type: "user", trusted: true },
      confidence: 0.95,
      sensitivity: "personal",
    });
  });

  afterAll(async () => {
    await wipeOwnerSubset(pool, ownerId).catch(() => undefined);
    await pool.end();
    await rm(backupRoot, { recursive: true, force: true });
  });

  it("backup → wipe subset → restore → reconcile preference", async () => {
    const { payload } = await createBackup(pool, { ownerId, backupRoot });
    expect(payload.memories.length).toBeGreaterThanOrEqual(1);

    await wipeOwnerSubset(pool, ownerId);
    const memory = new MemoryService({ pool, embeddingDimensions: 1024 });
    const afterWipe = await memory.search(ownerId, { query: "Backup", limit: 10 });
    expect(afterWipe.some((h) => h.memory.content.includes(phrase))).toBe(false);

    await restoreBackup(pool, { ownerId, backupRoot });
    const afterRestore = await memory.search(ownerId, { query: "Backup", limit: 10 });
    expect(afterRestore.some((h) => h.memory.content.includes(phrase))).toBe(true);
  });
});
