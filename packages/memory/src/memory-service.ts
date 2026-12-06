import type {
  MemoryRecord,
  MemorySearchQuery,
  MemorySearchResult,
} from "@open-muse/shared";
import type { Pool } from "pg";
import { randomUUID } from "node:crypto";

export interface MemoryServiceOptions {
  pool: Pool;
  embeddingDimensions: number;
  embedText?: (text: string) => Promise<number[]>;
}

export class MemoryService {
  constructor(private readonly opts: MemoryServiceOptions) {}

  async create(
    input: Omit<MemoryRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<MemoryRecord> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const record: MemoryRecord = { ...input, id, createdAt: now, updatedAt: now };

    await this.opts.pool.query(
      `INSERT INTO memories (
        id, owner_id, kind, namespace, content, metadata, source,
        confidence, sensitivity, expires_at, graph_refs, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        record.id,
        record.ownerId,
        record.kind,
        record.namespace,
        record.content,
        JSON.stringify(record.metadata),
        JSON.stringify(record.source),
        record.confidence,
        record.sensitivity,
        record.expiresAt ?? null,
        JSON.stringify(record.graphRefs ?? []),
        record.createdAt,
        record.updatedAt,
      ]
    );

    if (this.opts.embedText) {
      const vector = await this.opts.embedText(record.content);
      const vec = `[${vector.join(",")}]`;
      await this.opts.pool.query(
        `INSERT INTO memory_embeddings (memory_id, embedding) VALUES ($1, $2::vector)`,
        [record.id, vec]
      );
    }

    return record;
  }

  async getById(id: string, ownerId: string): Promise<MemoryRecord | null> {
    const r = await this.opts.pool.query(`SELECT * FROM memories WHERE id = $1 AND owner_id = $2`, [
      id,
      ownerId,
    ]);
    if (r.rowCount === 0) return null;
    return rowToMemory(r.rows[0]);
  }

  async delete(id: string, ownerId: string): Promise<boolean> {
    const r = await this.opts.pool.query(
      `DELETE FROM memories WHERE id = $1 AND owner_id = $2 RETURNING id`,
      [id, ownerId]
    );
    return (r.rowCount ?? 0) > 0;
  }

  async search(ownerId: string, q: MemorySearchQuery): Promise<MemorySearchResult[]> {
    const limit = q.limit ?? 20;
    const textWeight = q.textWeight ?? 0.5;
    const vectorWeight = q.vectorWeight ?? 0.5;

    if (this.opts.embedText && vectorWeight > 0) {
      const vector = await this.opts.embedText(q.query);
      const vec = `[${vector.join(",")}]`;
      const r = await this.opts.pool.query(
        `SELECT m.*,
          (1 - (e.embedding <=> $3::vector)) * $4 +
          ts_rank(to_tsvector('english', m.content), plainto_tsquery('english', $2)) * $5 AS score
         FROM memories m
         LEFT JOIN memory_embeddings e ON e.memory_id = m.id
         WHERE m.owner_id = $1
           AND ($6::text[] IS NULL OR m.kind = ANY($6))
           AND ($7::text IS NULL OR m.namespace = $7)
           AND ($9::boolean IS NOT TRUE OR COALESCE((m.source->>'trusted')::boolean, false) = true)
         ORDER BY score DESC
         LIMIT $8`,
        [
          ownerId,
          q.query,
          vec,
          vectorWeight,
          textWeight,
          q.kinds ?? null,
          q.namespace ?? null,
          limit,
          q.trustedOnly ?? false,
        ]
      );
      return r.rows.map((row) => ({
        memory: rowToMemory(row),
        score: Number(row.score),
        matchType: "hybrid" as const,
      }));
    }

    const r = await this.opts.pool.query(
      `SELECT m.*,
        ts_rank(to_tsvector('english', m.content), plainto_tsquery('english', $2)) AS score
       FROM memories m
       WHERE m.owner_id = $1
         AND to_tsvector('english', m.content) @@ plainto_tsquery('english', $2)
         AND ($3::text[] IS NULL OR m.kind = ANY($3))
         AND ($4::text IS NULL OR m.namespace = $4)
         AND ($6::boolean IS NOT TRUE OR COALESCE((m.source->>'trusted')::boolean, false) = true)
       ORDER BY score DESC
       LIMIT $5`,
      [ownerId, q.query, q.kinds ?? null, q.namespace ?? null, limit, q.trustedOnly ?? false]
    );
    return r.rows.map((row) => ({
      memory: rowToMemory(row),
      score: Number(row.score),
      matchType: "text" as const,
    }));
  }
}

function parseJson<T>(value: unknown): T {
  if (typeof value === "string") return JSON.parse(value) as T;
  return value as T;
}

function rowToMemory(row: Record<string, unknown>): MemoryRecord {
  return {
    id: String(row.id),
    ownerId: String(row.owner_id),
    kind: row.kind as MemoryRecord["kind"],
    namespace: String(row.namespace),
    content: String(row.content),
    metadata: parseJson<Record<string, unknown>>(row.metadata),
    source: parseJson<MemoryRecord["source"]>(row.source),
    confidence: Number(row.confidence),
    sensitivity: row.sensitivity as MemoryRecord["sensitivity"],
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    expiresAt: row.expires_at ? String(row.expires_at) : undefined,
    graphRefs: row.graph_refs
      ? parseJson<MemoryRecord["graphRefs"]>(row.graph_refs)
      : undefined,
  };
}