import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const MIGRATION_FILE = "001_init.sql";

/** Resolve SQL next to compiled output (Docker) or under `src/db` (tsx dev). */
export function resolveMigrationPath(): string {
  const candidates = [
    join(__dirname, "migrations", MIGRATION_FILE),
    join(__dirname, "..", "..", "src", "db", "migrations", MIGRATION_FILE),
  ];
  for (const path of candidates) {
    if (existsSync(path)) return path;
  }
  throw new Error(
    `Migration ${MIGRATION_FILE} not found (tried: ${candidates.join(", ")})`
  );
}