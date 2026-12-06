import { loadRepoEnv } from "../load-env.js";
loadRepoEnv();

import pg from "pg";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { listMigrationFiles } from "./migration-path.js";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  const pool = new pg.Pool({ connectionString: url });
  const files = listMigrationFiles();
  for (const file of files) {
    const sql = readFileSync(file, "utf8");
    await pool.query(sql);
    console.log(`Open-Muse: applied ${basename(file)}`);
  }
  console.log(`Open-Muse: migrations applied (${files.length} files)`);
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
