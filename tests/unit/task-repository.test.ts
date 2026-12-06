import { describe, expect, it, vi } from "vitest";
import type { Pool } from "pg";
import { TaskRepository } from "../../services/api/src/tasks/task-repository.js";

function mockPool(handlers: {
  onInsert?: (params: unknown[]) => void;
  onSelect?: (sql: string, params: unknown[]) => Record<string, unknown> | null;
}): Pool {
  return {
    query: vi.fn(async (sql: string, params?: unknown[]) => {
      const text = String(sql);
      if (text.includes("INSERT INTO agent_tasks")) {
        handlers.onInsert?.(params ?? []);
        return { rowCount: 1, rows: [] };
      }
      if (text.includes("SELECT * FROM agent_tasks") && text.includes("LIMIT")) {
        return { rowCount: 0, rows: [] };
      }
      if (text.includes("SELECT * FROM agent_tasks WHERE id")) {
        const row = handlers.onSelect?.(text, params ?? []);
        return { rowCount: row ? 1 : 0, rows: row ? [row] : [] };
      }
      return { rowCount: 0, rows: [] };
    }),
  } as unknown as Pool;
}

describe("TaskRepository", () => {
  it("creates a task with CREATED state and persists JSON columns", async () => {
    let insertParams: unknown[] | undefined;
    const repo = new TaskRepository(
      mockPool({
        onInsert: (params) => {
          insertParams = params;
        },
      })
    );

    const task = await repo.create({
      ownerId: "owner-1",
      title: "Smoke test",
      objective: "Verify repository wiring",
      priority: 2,
    });

    expect(task.state).toBe("CREATED");
    expect(task.ownerId).toBe("owner-1");
    expect(task.priority).toBe(2);
    expect(insertParams?.[1]).toBe("owner-1");
    expect(insertParams?.[4]).toBe("CREATED");
    expect(JSON.parse(String(insertParams?.[6]))).toEqual([]);
  });

  it("hydrates a row from the database", async () => {
    const repo = new TaskRepository(
      mockPool({
        onSelect: () => ({
          id: "t-1",
          owner_id: "owner-1",
          title: "Saved",
          objective: "Round-trip",
          state: "RUNNING",
          priority: 1,
          authorization_scope: ["network:http"],
          plan: [{ step: 1 }],
          tool_history: [],
          intermediate_results: { note: "ok" },
          created_at: "2026-01-01T00:00:00.000Z",
          updated_at: "2026-01-02T00:00:00.000Z",
          last_checkpoint_sequence: 3,
        }),
      })
    );

    const task = await repo.get("t-1", "owner-1");
    expect(task?.state).toBe("RUNNING");
    expect(task?.authorizationScope).toEqual(["network:http"]);
    expect(task?.lastCheckpointSequence).toBe(3);
  });
});