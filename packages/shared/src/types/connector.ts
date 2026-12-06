export type ConnectorClassification = "read_only" | "read_write" | "transaction";

export interface ConnectorManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  classification: ConnectorClassification;
  authentication: "none" | "api_key" | "oauth2" | "imap" | "mcp";
  supportedOperations: string[];
  permissions: string[];
  rateLimits?: { requestsPerMinute: number };
  securityRequirements: string[];
}

export interface ConnectorInstance {
  id: string;
  connectorId: string;
  ownerId: string;
  enabled: boolean;
  config: Record<string, unknown>;
  healthStatus: "unknown" | "healthy" | "degraded" | "error";
  lastCheckedAt?: string;
}