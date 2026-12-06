import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolveMigrationPath } from "../../services/api/src/db/migration-path.js";

describe("migration path resolution", () => {
  it("finds 001_init.sql for dev and docker layouts", () => {
    const path = resolveMigrationPath();
    expect(existsSync(path)).toBe(true);
    const sql = readFileSync(path, "utf8");
    expect(sql).toContain("CREATE EXTENSION");
    expect(sql).toContain("agent_tasks");
  });
});