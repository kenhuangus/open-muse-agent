import type { ConnectorManifest } from "@open-muse/shared";
import { builtinConnectors } from "./builtin/index.js";
import { validateConnectorManifest } from "./manifest-validation.js";
import type {
  ConnectorDefinition,
  ConnectorTestOptions,
  ConnectorTestResult,
} from "./types.js";

export class ConnectorRegistry {
  private readonly connectors = new Map<string, ConnectorDefinition>();

  register(definition: ConnectorDefinition): void {
    const { valid, errors } = validateConnectorManifest(definition.manifest);
    if (!valid) {
      throw new Error(
        `Invalid connector manifest for "${String(definition.manifest.id)}": ${errors.join("; ")}`
      );
    }
    this.connectors.set(definition.manifest.id, definition);
  }

  unregister(connectorId: string): boolean {
    return this.connectors.delete(connectorId);
  }

  has(connectorId: string): boolean {
    return this.connectors.has(connectorId);
  }

  get(connectorId: string): ConnectorDefinition | undefined {
    return this.connectors.get(connectorId);
  }

  getManifest(connectorId: string): ConnectorManifest | undefined {
    return this.connectors.get(connectorId)?.manifest;
  }

  list(): ConnectorDefinition[] {
    return [...this.connectors.values()].sort((a, b) =>
      a.manifest.id.localeCompare(b.manifest.id)
    );
  }

  listManifests(): ConnectorManifest[] {
    return this.list().map((c) => c.manifest);
  }

  validateManifest(manifest: unknown) {
    return validateConnectorManifest(manifest);
  }

  async testConnection(
    connectorId: string,
    options: ConnectorTestOptions = {}
  ): Promise<ConnectorTestResult> {
    const definition = this.connectors.get(connectorId);
    if (!definition) {
      return {
        ok: false,
        mode: "live",
        message: `Unknown connector: ${connectorId}`,
      };
    }
    if (!definition.testConnection) {
      return {
        ok: false,
        mode: "live",
        message: `Connector ${connectorId} does not implement testConnection`,
        liveVerificationPending: true,
      };
    }
    return definition.testConnection(options);
  }
}

export function createConnectorRegistry(
  options: { includeBuiltins?: boolean } = {}
): ConnectorRegistry {
  const includeBuiltins = options.includeBuiltins ?? true;
  const registry = new ConnectorRegistry();
  if (includeBuiltins) {
    for (const connector of builtinConnectors) {
      registry.register(connector);
    }
  }
  return registry;
}