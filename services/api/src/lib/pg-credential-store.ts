import type { Pool } from "pg";
import type { CredentialRecord, CredentialStore } from "@open-muse/credentials";

export class PgCredentialStore implements CredentialStore {
  constructor(private readonly pool: Pool) {}

  async put(row: CredentialRecord): Promise<void> {
    await this.pool.query(
      `INSERT INTO credentials (id, owner_id, connector_id, label, ciphertext, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (id) DO UPDATE SET
         label = EXCLUDED.label,
         ciphertext = EXCLUDED.ciphertext,
         updated_at = EXCLUDED.updated_at`,
      [
        row.id,
        row.ownerId,
        row.connectorId,
        row.label,
        row.ciphertext,
        row.createdAt,
        row.updatedAt,
      ]
    );
  }

  async get(id: string): Promise<CredentialRecord | null> {
    const { rows } = await this.pool.query(
      `SELECT id, owner_id, connector_id, label, ciphertext, created_at, updated_at
       FROM credentials WHERE id = $1`,
      [id]
    );
    const r = rows[0];
    if (!r) return null;
    return {
      id: r.id,
      ownerId: r.owner_id,
      connectorId: r.connector_id,
      label: r.label,
      ciphertext: r.ciphertext,
      createdAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
    };
  }

  async listByOwner(ownerId: string): Promise<CredentialRecord[]> {
    const { rows } = await this.pool.query(
      `SELECT id, owner_id, connector_id, label, ciphertext, created_at, updated_at
       FROM credentials WHERE owner_id = $1 ORDER BY created_at DESC`,
      [ownerId]
    );
    return rows.map((r) => ({
      id: r.id,
      ownerId: r.owner_id,
      connectorId: r.connector_id,
      label: r.label,
      ciphertext: r.ciphertext,
      createdAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
    }));
  }

  async delete(id: string): Promise<boolean> {
    const res = await this.pool.query(`DELETE FROM credentials WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  }
}
