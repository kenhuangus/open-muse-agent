import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Load repo-root `.env` into process.env (does not override existing vars). */
export function loadRepoEnv(): void {
  const root = join(process.cwd(), ".env");
  const alt = join(process.cwd(), "..", "..", ".env");
  const path = existsSync(root) ? root : existsSync(alt) ? alt : null;
  if (!path) return;
  const text = readFileSync(path, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!(key in process.env) || process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}