import type { MEMORY_KINDS, SENSITIVITY_LEVELS } from "../constants.js";

export type MemoryKind = (typeof MEMORY_KINDS)[number];
export type SensitivityLevel = (typeof SENSITIVITY_LEVELS)[number];

export interface MemoryRecord {
  id: string;
  ownerId: string;
  kind: MemoryKind;
  namespace: string;
  content: string;
  metadata: Record<string, unknown>;
  source: {
    type: "user" | "agent" | "connector" | "external" | "consolidation";
    ref?: string;
    trusted: boolean;
  };
  confidence: number;
  sensitivity: SensitivityLevel;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  graphRefs?: KnowledgeGraphRef[];
}

export interface KnowledgeGraphRef {
  entityType:
    | "person"
    | "organization"
    | "project"
    | "event"
    | "preference"
    | "commitment";
  entityId: string;
  relation: string;
}

export interface MemorySearchQuery {
  query: string;
  kinds?: MemoryKind[];
  namespace?: string;
  limit?: number;
  minConfidence?: number;
  vectorWeight?: number;
  textWeight?: number;
  /** When true, exclude memories whose source.trusted is false (FP-24 quarantine). */
  trustedOnly?: boolean;
}

export interface MemorySearchResult {
  memory: MemoryRecord;
  score: number;
  matchType: "vector" | "text" | "hybrid" | "graph";
}