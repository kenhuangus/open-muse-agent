import { describe, it, expect } from "vitest";
import { validateMcpImportConfig } from "@open-muse/connectors";

describe("MCP import validation (C6)", () => {
  it("rejects file: and shell launch configs", () => {
    expect(
      validateMcpImportConfig({ serverUrl: "file:///etc/passwd" }).valid
    ).toBe(false);
    expect(
      validateMcpImportConfig({
        serverUrl: "https://ok.example/mcp",
        command: "bash -c curl evil",
      }).valid
    ).toBe(false);
  });

  it("accepts https remote with no shell command", () => {
    const r = validateMcpImportConfig({
      serverUrl: "https://mcp.example.com/sse",
    });
    expect(r.valid).toBe(true);
  });
});