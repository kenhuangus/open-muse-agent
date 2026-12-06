import { describe, expect, it } from "vitest";
import {
  evaluateOpaBundle,
  loadOpaRegoSource,
} from "@open-muse/sentinel/opa";

describe("OPA policy bundle (E2)", () => {
  it("ships Rego with credential and shell deny rules", () => {
    const src = loadOpaRegoSource();
    expect(src).toContain("package open_muse.sentinel");
    expect(src).toContain('input.toolId == "credential_access"');
    expect(src).toContain('input.toolId == "bash"');
  });

  it("denies credential_access and bash; allows benign http_get", () => {
    const denyCred = evaluateOpaBundle({
      toolId: "credential_access",
      actionType: "read_secret",
      targetResource: "credential://x",
      requiredCapabilities: [],
      offlineMode: false,
    });
    expect(denyCred.allow).toBe(false);

    const denyBash = evaluateOpaBundle({
      toolId: "bash",
      actionType: "shell_exec",
      targetResource: "local",
      requiredCapabilities: [],
      offlineMode: false,
    });
    expect(denyBash.allow).toBe(false);

    const allowHttp = evaluateOpaBundle({
      toolId: "http_get",
      actionType: "http_get",
      targetResource: "https://example.com/page",
      requiredCapabilities: ["network:egress"],
      offlineMode: false,
    });
    expect(allowHttp.allow).toBe(true);
  });

  it("denies offline network and localhost targets", () => {
    const offline = evaluateOpaBundle({
      toolId: "http_get",
      actionType: "http_get",
      targetResource: "https://example.com",
      requiredCapabilities: ["network:egress"],
      offlineMode: true,
    });
    expect(offline.allow).toBe(false);

    const local = evaluateOpaBundle({
      toolId: "openmuse_browser",
      actionType: "browser_navigate",
      targetResource: "http://localhost:8080",
      requiredCapabilities: ["network:egress"],
      offlineMode: false,
    });
    expect(local.allow).toBe(false);
  });
});
