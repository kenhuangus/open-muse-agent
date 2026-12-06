"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

interface ConnectorRow {
  id: string;
  name: string;
  description: string;
  classification: string;
  enabled: boolean;
}

export function ConnectorsPanel() {
  const [rows, setRows] = useState<ConnectorRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await apiGet<ConnectorRow[]>("/api/v1/connectors");
      setRows(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function toggle(id: string, enable: boolean) {
    try {
      await apiPost(`/api/v1/connectors/${id}/${enable ? "enable" : "disable"}`, {});
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <PanelChrome
      title="Connectors"
      lead="Built-in integration contracts. Disable to block API test and future agent use."
    >
      <div className="card" style={{ marginBottom: "1rem" }} data-testid="sandbox-banner">
        <strong>Sandbox mode</strong>
        <p className="muted" style={{ margin: "0.35rem 0 0", fontSize: "0.9rem" }}>
          Gmail and Calendar demos use local fixtures until OAuth credentials are configured.
          Live tokens stay isolated from the model.
        </p>
      </div>
      {error && <p className="err">{error}</p>}
      <ul className="card-list">
        {rows.map((row) => (
          <li key={row.id} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
              <strong>{row.name}</strong>
              <span className={`badge ${row.enabled ? "badge--ok" : ""}`}>
                {row.enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
            <p className="muted" style={{ margin: "0.35rem 0 0", fontSize: "0.9rem" }}>
              {row.description}
            </p>
            <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={row.enabled}
                onClick={() => void toggle(row.id, true)}
              >
                Enable
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={!row.enabled}
                onClick={() => void toggle(row.id, false)}
              >
                Disable
              </button>
            </div>
          </li>
        ))}
      </ul>
    </PanelChrome>
  );
}