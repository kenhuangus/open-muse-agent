import { describe, expect, it } from "vitest";
import pg from "pg";
import { TaskRepository } from "../../services/api/src/tasks/task-repository.js";
import { resolveMigrationPath } from "../../services/api/src/db/migration-path.js";
import { readFileSync } from "node:fs";

const databaseUrl = process.env.DATABASE_URL;
const describePg = databaseUrl ? describe : describe.skip;

describePg("TaskRepository (postgres)", () => {
  it("creates and reads a task when DATABASE_URL is set", async () => {
    const pool = new pg.Pool({ connectionString: databaseUrl });
    const repo = new TaskRepository(pool);
    try {
      const sql = readFileSync(resolveMigrationPath(), "utf8");
      await pool.query(sql);
      const created = await repo.create({
        ownerId: "integration-owner",
        title: "Integration",
        objective: "DB round trip",
      });
      const loaded = await repo.get(created.id, "integration-owner");
      expect(loaded?.title).toBe("Integration");
      expect(loaded?.state).toBe("CREATED");
    } finally {
      await pool.end();
    }
  });
});