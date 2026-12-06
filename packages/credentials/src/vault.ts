import { randomUUID } from "node:crypto";
import { decryptSecret, deriveMasterKey, encryptSecret } from "./crypto.js";

export type CredentialRecord = {
  id: string;
  ownerId: string;
  connectorId: string;
  label: string;
  /** Ciphertext only — never expose to the reasoning agent. */
  ciphertext: string;
  createdAt: string;
  updatedAt: string;
};

/** Metadata safe for agent / UI surfaces — no secret material. */
export type CredentialMetadata = {
  id: string;
  ownerId: string;
  connectorId: string;
  label: string;
  createdAt: string;
  updatedAt: string;
  hasSecret: true;
};

export interface CredentialStore {
  put(row: CredentialRecord): Promise<void>;
  get(id: string): Promise<CredentialRecord | null>;
  listByOwner(ownerId: string): Promise<CredentialRecord[]>;
  delete(id: string): Promise<boolean>;
}

export class MemoryCredentialStore implements CredentialStore {
  private readonly rows = new Map<string, CredentialRecord>();

  async put(row: CredentialRecord): Promise<void> {
    this.rows.set(row.id, row);
  }

  async get(id: string): Promise<CredentialRecord | null> {
    return this.rows.get(id) ?? null;
  }

  async listByOwner(ownerId: string): Promise<CredentialRecord[]> {
    return [...this.rows.values()].filter((r) => r.ownerId === ownerId);
  }

  async delete(id: string): Promise<boolean> {
    return this.rows.delete(id);
  }
}

export class CredentialVault {
  private readonly key: Buffer;

  constructor(
    private readonly store: CredentialStore,
    masterSecret = process.env.OPEN_MUSE_CREDENTIAL_MASTER_KEY ?? "dev-only-open-muse-credential-key"
  ) {
    this.key = deriveMasterKey(masterSecret);
  }

  async storeSecret(input: {
    ownerId: string;
    connectorId: string;
    label: string;
    secret: string;
    id?: string;
  }): Promise<CredentialMetadata> {
    const now = new Date().toISOString();
    const id = input.id ?? randomUUID();
    const row: CredentialRecord = {
      id,
      ownerId: input.ownerId,
      connectorId: input.connectorId,
      label: input.label,
      ciphertext: encryptSecret(input.secret, this.key),
      createdAt: now,
      updatedAt: now,
    };
    await this.store.put(row);
    return toMetadata(row);
  }

  async listMetadata(ownerId: string): Promise<CredentialMetadata[]> {
    const rows = await this.store.listByOwner(ownerId);
    return rows.map(toMetadata);
  }

  /**
   * Agent-facing read path: metadata only. Never returns plaintext or ciphertext.
   */
  async agentSafeGet(id: string): Promise<CredentialMetadata | null> {
    const row = await this.store.get(id);
    if (!row) return null;
    return toMetadata(row);
  }

  /**
   * Privileged connector runtime only — not callable from agent tools.
   */
  async revealSecret(id: string, caller: { role: "connector_runtime" | "admin" }): Promise<string> {
    if (caller.role !== "connector_runtime" && caller.role !== "admin") {
      throw new Error("credential_reveal_denied");
    }
    const row = await this.store.get(id);
    if (!row) throw new Error("credential_not_found");
    return decryptSecret(row.ciphertext, this.key);
  }
}

function toMetadata(row: CredentialRecord): CredentialMetadata {
  return {
    id: row.id,
    ownerId: row.ownerId,
    connectorId: row.connectorId,
    label: row.label,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    hasSecret: true,
  };
}
