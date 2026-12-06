import { afterEach, describe, expect, it } from "vitest";
import {
  createConnectorRegistry,
  ConnectorRegistry,
  validateConnectorManifest,
  SANDBOX_TEST_ACCOUNT_CONFIG_KEY,
} from "./index.js";
import type { ConnectorManifest } from "@open-muse/shared";

describe("ConnectorRegistry", () => {
  const originalSandbox = process.env.OPEN_MUSE_CONNECTOR_SANDBOX;

  afterEach(() => {
    if (originalSandbox === undefined) {
      delete process.env.OPEN_MUSE_CONNECTOR_SANDBOX;
    } else {
      process.env.OPEN_MUSE_CONNECTOR_SANDBOX = originalSandbox;
    }
  });

  it("loads built-in connector manifests", () => {
    const registry = createConnectorRegistry();
    const ids = registry.listManifests().map((m) => m.id);
    expect(ids).toEqual(["gmail", "google_calendar", "mcp_import"]);
  });

  it("rejects invalid manifests on register", () => {
    const registry = new ConnectorRegistry();
    expect(() =>
      registry.register({
        manifest: {
          id: "bad",
          name: "",
          version: "1",
          description: "x",
          classification: "read_only",
          authentication: "none",
          supportedOperations: [],
          permissions: ["p"],
          securityRequirements: ["s"],
        },
      })
    ).toThrow(/Invalid connector manifest/);
  });

  it("tests gmail in sandbox config mode", async () => {
    const registry = createConnectorRegistry();
    const result = await registry.testConnection("gmail", {
      config: { [SANDBOX_TEST_ACCOUNT_CONFIG_KEY]: true },
    });
    expect(result.ok).toBe(true);
    expect(result.mode).toBe("sandbox");
  });

  it("mcp_import only accepts sandbox without live credentials", async () => {
    delete process.env.OPEN_MUSE_CONNECTOR_SANDBOX;
    const registry = createConnectorRegistry();
    const live = await registry.testConnection("mcp_import", { config: {} });
    expect(live.ok).toBe(false);
    expect(live.liveVerificationPending).toBe(true);

    const sandbox = await registry.testConnection("mcp_import", {
      config: { [SANDBOX_TEST_ACCOUNT_CONFIG_KEY]: true },
    });
    expect(sandbox.ok).toBe(true);
    expect(sandbox.mode).toBe("sandbox");
  });
});

describe("validateConnectorManifest", () => {
  const valid: ConnectorManifest = {
    id: "example_connector",
    name: "Example",
    version: "1.0.0",
    description: "Example connector",
    classification: "read_only",
    authentication: "api_key",
    supportedOperations: ["ping"],
    permissions: ["example.read"],
    securityRequirements: ["audit_log"],
  };

  it("accepts a well-formed manifest", () => {
    const r = validateConnectorManifest(valid);
    expect(r.valid).toBe(true);
    expect(r.errors).toHaveLength(0);
  });

  it("reports missing fields", () => {
    const r = validateConnectorManifest({ id: "x" });
    expect(r.valid).toBe(false);
    expect(r.errors.length).toBeGreaterThan(3);
  });
});