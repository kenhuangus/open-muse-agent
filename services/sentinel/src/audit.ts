export type AuditEntry = {
  id: string;
  requestId: string;
  toolId: string;
  actionType: string;
  decision: string;
  denialReason?: string;
  targetResource?: string;
  createdAt: string;
};

export interface AuditSink {
  append(entry: AuditEntry): Promise<void>;
  list(limit?: number): Promise<AuditEntry[]>;
}

export class MemoryAuditSink implements AuditSink {
  private readonly entries: AuditEntry[] = [];

  async append(entry: AuditEntry): Promise<void> {
    this.entries.push(entry);
  }

  async list(limit = 100): Promise<AuditEntry[]> {
    return this.entries.slice(-limit);
  }

  clear(): void {
    this.entries.length = 0;
  }
}

/** Shared process-local sink so evaluate + tests can observe ALLOW rows. */
export const defaultAuditSink = new MemoryAuditSink();
