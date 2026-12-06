import type { ConnectorDefinition } from "../types.js";
import {
  isSandboxTestAccountMode,
  liveConnectionPending,
  sandboxConnectionSuccess,
} from "../sandbox.js";

export const mcpImportConnector: ConnectorDefinition = {
  manifest: {
    id: "mcp_import",
    name: "MCP Server Import",
    version: "0.1.0",
    description:
      "Register a user-defined MCP server after security validation and explicit authorization. Remote tool metadata is treated as untrusted.",
    classification: "read_write",
    authentication: "mcp",
    supportedOperations: [
      "mcp.discover",
      "mcp.list_tools",
      "mcp.invoke_tool",
      "mcp.health_check",
    ],
    permissions: [
      "mcp.server.import",
      "mcp.tools.invoke",
      "network.outbound",
    ],
    securityRequirements: [
      "explicit_user_authorization_before_import",
      "static_security_validation",
      "untrusted_tool_descriptions",
      "sentinel_approval_for_external_calls",
      "credential_isolation",
    ],
  },
  async testConnection(options) {
    const config = options.config ?? {};
    if (isSandboxTestAccountMode(config)) {
      return sandboxConnectionSuccess(
        "mcp_import",
        "manifest-only stub; MCP transport not started in sandbox"
      );
    }
    return liveConnectionPending("mcp_import");
  },
};