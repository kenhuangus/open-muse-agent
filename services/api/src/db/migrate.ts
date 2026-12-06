import { loadRepoEnv } from "../load-env.js";
loadRepoEnv();

import pg from "pg";
import { readFileSync } from "node:fs";
import { resolveMigrationPath } from "./migration-path.js";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  const sql = readFileSync(resolveMigrationPath(), "utf8");
  const pool = new pg.Pool({ connectionString: url });
  await pool.query(sql);
  console.log("Open-Muse: migrations applied");
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});