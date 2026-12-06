import { cpSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const apiRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const dest = join(apiRoot, "dist/db/migrations");
mkdirSync(dest, { recursive: true });
cpSync(join(apiRoot, "src/db/migrations"), dest, { recursive: true });
console.log("Copied SQL migrations to", dest);