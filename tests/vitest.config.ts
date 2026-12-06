import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts", "tests/security/**/*.test.ts"],
    environment: "node",
    passWithNoTests: false,
  },
  resolve: {
    alias: {
      "@open-muse/shared": path.join(root, "packages/shared/src/index.ts"),
      "@open-muse/sentinel/policy": path.join(root, "services/sentinel/src/policy.ts"),
      "@open-muse/sentinel/opa": path.join(root, "services/sentinel/src/opa-bundle.ts"),
      "@open-muse/sentinel/audit": path.join(root, "services/sentinel/src/audit.ts"),
      "@open-muse/credentials": path.join(root, "packages/credentials/src/index.ts"),
      "@open-muse/skills": path.join(root, "packages/skills/src/index.ts"),
      "@open-muse/connectors": path.join(root, "packages/connectors/src/index.ts"),
    },
  },
});