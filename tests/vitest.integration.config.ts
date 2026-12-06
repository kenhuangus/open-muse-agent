import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export default defineConfig({
  test: {
    include: ["tests/integration/**/*.test.ts"],
    environment: "node",
    passWithNoTests: false,
    testTimeout: 30_000,
  },
  resolve: {
    alias: {
      "@open-muse/shared": path.join(root, "packages/shared/src/index.ts"),
      "@open-muse/memory": path.join(root, "packages/memory/src/index.ts"),
      "@open-muse/sentinel/policy": path.join(root, "services/sentinel/src/policy.ts"),
      "@open-muse/sentinel/audit": path.join(root, "services/sentinel/src/audit.ts"),
      "@open-muse/connectors": path.join(root, "packages/connectors/src/index.ts"),
      "@open-muse/credentials": path.join(root, "packages/credentials/src/index.ts"),
    },
  },
});