import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Directory with numbered `*.sql` migrations (Docker dist or tsx src). */
export function resolveMigrationsDir(): string {
  const candidates = [
    join(__dirname, "migrations"),
    join(__dirname, "..", "..", "src", "db", "migrations"),
  ];
  for (const path of candidates) {
    if (existsSync(path)) return path;
  }
  throw new Error(`Migrations directory not found (tried: ${candidates.join(", ")})`);
}

/** Sorted migration SQL files (001_…, 002_…). */
export function listMigrationFiles(): string[] {
  const dir = resolveMigrationsDir();
  return readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => join(dir, f));
}

/** @deprecated use listMigrationFiles — kept for older callers. */
export function resolveMigrationPath(): string {
  const files = listMigrationFiles();
  if (!files.length) throw new Error("No migration SQL files found");
  return files[0];
}
