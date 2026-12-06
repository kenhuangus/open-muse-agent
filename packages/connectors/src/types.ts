import type { ConnectorManifest } from "@open-muse/shared";
import type { SandboxConnectionProbe } from "./sandbox.js";

export interface ConnectorTestOptions {
  config?: Record<string, unknown>;
}

export type ConnectorTestResult = SandboxConnectionProbe;

export interface ConnectorDefinition {
  manifest: ConnectorManifest;
  testConnection?: (options: ConnectorTestOptions) => Promise<ConnectorTestResult>;
}