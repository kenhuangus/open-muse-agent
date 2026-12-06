import type { AgentTask, TaskCheckpoint, TaskState } from "@open-muse/shared";
import type { Pool } from "pg";
import { randomUUID } from "node:crypto";

export class TaskRepository {
  constructor(private readonly pool: Pool) {}

  async create(input: {
    ownerId: string;
    title: string;
    objective: string;
    priority?: number;
  }): Promise<AgentTask> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const task: AgentTask = {
      id,
      ownerId: input.ownerId,
      title: input.title,
      objective: input.objective,
      state: "CREATED",
      priority: input.priority ?? 0,
      authorizationScope: [],
      plan: [],
      toolHistory: [],
      intermediateResults: {},
      createdAt: now,
      updatedAt: now,
      lastCheckpointSequence: 0,
    };
    await this.pool.query(
      `INSERT INTO agent_tasks (
        id, owner_id, title, objective, state, priority, plan, tool_history,
        intermediate_results, created_at, updated_at, last_checkpoint_sequence
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        task.id,
        task.ownerId,
        task.title,
        task.objective,
        task.state,
        task.priority,
        JSON.stringify(task.plan),
        JSON.stringify(task.toolHistory),
        JSON.stringify(task.intermediateResults),
        task.createdAt,
        task.updatedAt,
        task.lastCheckpointSequence,
      ]
    );
    return task;
  }

  async get(id: string, ownerId: string): Promise<AgentTask | null> {
    const r = await this.pool.query(`SELECT * FROM agent_tasks WHERE id = $1 AND owner_id = $2`, [
      id,
      ownerId,
    ]);
    if (!r.rowCount) return null;
    return rowToTask(r.rows[0]);
  }

  async list(ownerId: string, limit = 50): Promise<AgentTask[]> {
    const r = await this.pool.query(
      `SELECT * FROM agent_tasks WHERE owner_id = $1 ORDER BY updated_at DESC LIMIT $2`,
      [ownerId, limit]
    );
    return r.rows.map(rowToTask);
  }

  async listByStates(ownerId: string, states: TaskState[]): Promise<AgentTask[]> {
    if (states.length === 0) return [];
    const r = await this.pool.query(
      `SELECT * FROM agent_tasks WHERE owner_id = $1 AND state = ANY($2::text[]) ORDER BY updated_at ASC`,
      [ownerId, states]
    );
    return r.rows.map(rowToTask);
  }

  async updateState(
    id: string,
    ownerId: string,
    patch: Partial<
      Pick<
        AgentTask,
        | "state"
        | "plan"
        | "toolHistory"
        | "intermediateResults"
        | "outcome"
        | "startedAt"
        | "completedAt"
      >
    >
  ): Promise<AgentTask | null> {
    const existing = await this.get(id, ownerId);
    if (!existing) return null;
    const next: AgentTask = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    await this.pool.query(
      `UPDATE agent_tasks SET
        state = $3, plan = $4, tool_history = $5, intermediate_results = $6,
        outcome = $7, started_at = $8, completed_at = $9, updated_at = $10
       WHERE id = $1 AND owner_id = $2`,
      [
        id,
        ownerId,
        next.state,
        JSON.stringify(next.plan),
        JSON.stringify(next.toolHistory),
        JSON.stringify(next.intermediateResults),
        next.outcome ?? null,
        next.startedAt ?? null,
        next.completedAt ?? null,
        next.updatedAt,
      ]
    );
    return next;
  }

  async saveCheckpoint(task: AgentTask): Promise<TaskCheckpoint> {
    const sequence = task.lastCheckpointSequence + 1;
    const cp: TaskCheckpoint = {
      id: randomUUID(),
      taskId: task.id,
      createdAt: new Date().toISOString(),
      state: task.state,
      plan: task.plan,
      toolHistory: task.toolHistory,
      intermediateResults: task.intermediateResults,
      sequence,
    };
    await this.pool.query(
      `INSERT INTO task_checkpoints (
        id, task_id, sequence, state, plan, tool_history, intermediate_results
      ) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        cp.id,
        cp.taskId,
        cp.sequence,
        cp.state,
        JSON.stringify(cp.plan),
        JSON.stringify(cp.toolHistory),
        JSON.stringify(cp.intermediateResults),
      ]
    );
    await this.pool.query(
      `UPDATE agent_tasks SET last_checkpoint_sequence = $3 WHERE id = $1 AND owner_id = $2`,
      [task.id, task.ownerId, sequence]
    );
    return cp;
  }

  async latestCheckpoint(taskId: string): Promise<TaskCheckpoint | null> {
    const r = await this.pool.query(
      `SELECT * FROM task_checkpoints WHERE task_id = $1 ORDER BY sequence DESC LIMIT 1`,
      [taskId]
    );
    if (!r.rowCount) return null;
    const row = r.rows[0];
    return {
      id: String(row.id),
      taskId: String(row.task_id),
      createdAt: String(row.created_at),
      state: row.state as TaskState,
      plan: row.plan,
      toolHistory: row.tool_history,
      intermediateResults: row.intermediate_results,
      sequence: Number(row.sequence),
    };
  }
}

function pgTimestamptz(value: unknown): string | undefined {
  if (value == null) return undefined;
  if (value instanceof Date) return value.toISOString();
  const text = String(value);
  const asDate = new Date(text);
  return Number.isNaN(asDate.getTime()) ? text : asDate.toISOString();
}

function rowToTask(row: Record<string, unknown>): AgentTask {
  return {
    id: String(row.id),
    ownerId: String(row.owner_id),
    title: String(row.title),
    objective: String(row.objective),
    state: row.state as AgentTask["state"],
    priority: Number(row.priority),
    authorizationScope: (row.authorization_scope as string[]) ?? [],
    executionBudget: row.execution_budget as AgentTask["executionBudget"],
    plan: row.plan as AgentTask["plan"],
    toolHistory: row.tool_history as AgentTask["toolHistory"],
    intermediateResults: row.intermediate_results as Record<string, unknown>,
    completionCriteria: row.completion_criteria
      ? String(row.completion_criteria)
      : undefined,
    outcome: row.outcome ? String(row.outcome) : undefined,
    parentTaskId: row.parent_task_id ? String(row.parent_task_id) : undefined,
    workerAgentRole: row.worker_agent_role ? String(row.worker_agent_role) : undefined,
    createdAt: pgTimestamptz(row.created_at) ?? new Date().toISOString(),
    updatedAt: pgTimestamptz(row.updated_at) ?? new Date().toISOString(),
    startedAt: pgTimestamptz(row.started_at),
    completedAt: pgTimestamptz(row.completed_at),
    lastCheckpointSequence: Number(row.last_checkpoint_sequence),
  };
}