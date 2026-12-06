import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import {
  listMigrationFiles,
  resolveMigrationPath,
} from "../../services/api/src/db/migration-path.js";

describe("migration path resolution", () => {
  it("finds 001_init.sql for dev and docker layouts", () => {
    const path = resolveMigrationPath();
    expect(existsSync(path)).toBe(true);
    const sql = readFileSync(path, "utf8");
    expect(sql).toContain("CREATE EXTENSION");
    expect(sql).toContain("agent_tasks");
  });

  it("lists all numbered migration files in order", () => {
    const files = listMigrationFiles();
    const names = files.map((f) => f.replace(/\\/g, "/").split("/").pop());
    expect(names?.[0]).toBe("001_init.sql");
    expect(names).toContain("004_spaces.sql");
  });
});
