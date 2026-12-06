"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet, wsEventsUrl } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

interface TaskRow {
  id: string;
  title: string;
  state: string;
  updatedAt: string;
  outcome?: string;
}

export function TaskMonitor() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const rows = await apiGet<TaskRow[]>("/api/v1/tasks");
      setTasks(rows);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void refresh();
    const ws = new WebSocket(wsEventsUrl());
    ws.onmessage = () => void refresh();
    const t = setInterval(refresh, 15_000);
    return () => {
      ws.close();
      clearInterval(t);
    };
  }, [refresh]);

  return (
    <PanelChrome
      title="Active tasks"
      lead="Background objectives run on Pi with Sentinel-gated tools. Updates stream live when the API is connected."
    >
      {error && <p className="err">{error}</p>}
      <ul className="card-list">
        {tasks.map((task) => (
          <li key={task.id} className="card">
            <strong>{task.title}</strong>
            <div className="muted" style={{ fontSize: "0.88rem", marginTop: 4 }}>
              <span className="badge">{task.state}</span>
              <span style={{ marginLeft: 8 }}>{new Date(task.updatedAt).toLocaleString()}</span>
            </div>
            {task.outcome && <pre className="code-block">{task.outcome.slice(0, 1500)}</pre>}
          </li>
        ))}
      </ul>
      {tasks.length === 0 && !error && <p className="muted">No tasks yet. Start one from Chat → Background objective.</p>}
    </PanelChrome>
  );
}