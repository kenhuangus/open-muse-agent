import { describe, it, expect, beforeAll, afterAll } from "vitest";
import pg from "pg";
import { MemoryService } from "../../packages/memory/src/index.js";

const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://openmuse:openmuse@127.0.0.1:5433/open_muse_agent";

describe("FP-01 memory survives new DB connection (restart simulation)", () => {
  let poolA: pg.Pool;
  let poolB: pg.Pool;
  const ownerId = `fp01-${Date.now()}`;
  const phrase = `Preferred tea is oolong ${Date.now()}`;

  beforeAll(async () => {
    poolA = new pg.Pool({ connectionString: databaseUrl });
    poolB = new pg.Pool({ connectionString: databaseUrl });
    const memory = new MemoryService({ pool: poolA, embeddingDimensions: 1024 });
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
    await poolA.end();
  });

  afterAll(async () => {
    await poolB.end();
  });

  it("finds preference after reconnecting a fresh pool", async () => {
    const memory = new MemoryService({ pool: poolB, embeddingDimensions: 1024 });
    const hits = await memory.search(ownerId, { query: "oolong", limit: 10 });
    expect(hits.some((h) => h.memory.content.includes(phrase))).toBe(true);
  });
});