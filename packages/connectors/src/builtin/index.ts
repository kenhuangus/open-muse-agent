import type { ConnectorDefinition } from "../types.js";
import { gmailConnector } from "./gmail.js";
import { googleCalendarConnector } from "./google-calendar.js";
import { mcpImportConnector } from "./mcp-import.js";

export const builtinConnectors: ConnectorDefinition[] = [
  gmailConnector,
  googleCalendarConnector,
  mcpImportConnector,
];

export { gmailConnector, googleCalendarConnector, mcpImportConnector };