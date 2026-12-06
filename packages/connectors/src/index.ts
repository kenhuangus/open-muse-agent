export type {
  ConnectorClassification,
  ConnectorInstance,
  ConnectorManifest,
} from "@open-muse/shared";

export { validateConnectorManifest } from "./manifest-validation.js";
export type { ManifestValidationResult } from "./manifest-validation.js";

export {
  isSandboxTestAccountMode,
  sandboxConnectionSuccess,
  liveConnectionPending,
  SANDBOX_TEST_ACCOUNT_CONFIG_KEY,
} from "./sandbox.js";
export type { SandboxConnectionProbe } from "./sandbox.js";

export {
  GMAIL_SANDBOX_INBOX,
  summarizeGmailSandbox,
  draftCalendarInvite,
  validateMcpImportConfig,
} from "./sandbox-fixtures.js";

export type {
  ConnectorDefinition,
  ConnectorTestOptions,
  ConnectorTestResult,
} from "./types.js";

export {
  builtinConnectors,
  gmailConnector,
  googleCalendarConnector,
  mcpImportConnector,
} from "./builtin/index.js";

export {
  ConnectorRegistry,
  createConnectorRegistry,
} from "./registry.js";