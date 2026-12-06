"use client";

import { useCallback, useEffect, useState } from "react";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

interface ScheduleRow {
  id: string;
  name: string;
  cron?: string | null;
  naturalSchedule?: string | null;
  enabled: boolean;
  nextRunAt?: string | null;
}

export function SchedulesPanel() {
  const [rows, setRows] = useState<ScheduleRow[]>([]);
  const [name, setName] = useState("Weekly research review");
  const [cron, setCron] = useState("0 9 * * 5");
  const [objective, setObjective] = useState("Summarize new papers on agent security");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await apiGet<ScheduleRow[]>("/api/v1/schedules");
      setRows(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function createSchedule(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiPost("/api/v1/schedules", {
        name,
        cron,
        enabled: true,
        payload: {
          title: name,
          objective,
          runInBackground: true,
        },
      });
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <PanelChrome
      title="Schedules"
      lead="Recurring background jobs (cron). Dispatches tasks through the scheduler worker."
    >
      {error && <p className="err">{error}</p>}

      <form className="card" onSubmit={createSchedule} style={{ display: "grid", gap: "0.75rem" }}>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Cron expression
          <input value={cron} onChange={(e) => setCron(e.target.value)} required />
        </label>
        <label>
          Task objective
          <textarea value={objective} onChange={(e) => setObjective(e.target.value)} rows={3} required />
        </label>
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Saving…" : "Create schedule"}
        </button>
      </form>

      <ul className="card-list" style={{ marginTop: "1.25rem" }}>
        {rows.length === 0 && <li className="muted">No schedules yet.</li>}
        {rows.map((row) => (
          <li key={row.id} className="card">
            <strong>{row.name}</strong>
            <div className="muted" style={{ fontSize: "0.9rem", marginTop: 4 }}>
              {row.cron ?? row.naturalSchedule ?? "—"}
              {row.nextRunAt && ` · next ${new Date(row.nextRunAt).toLocaleString()}`}
            </div>
            <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => void apiPost(`/api/v1/schedules/${row.id}/run`, {}).then(refresh)}
              >
                Run now
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => void apiDelete(`/api/v1/schedules/${row.id}`).then(refresh)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </PanelChrome>
  );
}