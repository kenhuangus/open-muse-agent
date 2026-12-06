"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

interface SystemStatus {
  emergencyStop: boolean;
  offlineMode: boolean;
}

const POLL_MS = 10_000;

export function SettingsPanel() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await apiGet<SystemStatus>("/api/v1/system/status");
      setStatus(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void refresh();
    const t = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(t);
  }, [refresh]);

  return (
    <PanelChrome
      title="Settings"
      lead="Runtime flags from the API. These reflect server environment variables."
    >
      {error && <p className="err">{error}</p>}

      <div className="card" style={{ display: "grid", gap: "1.25rem" }}>
        <StatusToggle
          label="Emergency stop"
          description="Halts risky automation until operators clear the flag."
          on={status?.emergencyStop ?? false}
          loading={!status && !error}
          tone="danger"
        />
        <StatusToggle
          label="Offline mode"
          description="Restricts external connectors and network tools."
          on={status?.offlineMode ?? false}
          loading={!status && !error}
          tone="neutral"
        />
      </div>

      <p className="muted" style={{ marginTop: "1rem", fontSize: "0.85rem" }}>
        Refreshes every {POLL_MS / 1000}s from <code>GET /api/v1/system/status</code>.
      </p>
    </PanelChrome>
  );
}

function StatusToggle({
  label,
  description,
  on,
  loading,
  tone,
}: {
  label: string;
  description: string;
  on: boolean;
  loading: boolean;
  tone: "danger" | "neutral";
}) {
  return (
    <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
      <span
        className={`badge ${on ? (tone === "danger" ? "badge--err" : "badge--ok") : ""}`}
        aria-hidden
      >
        {loading ? "…" : on ? "On" : "Off"}
      </span>
      <div>
        <div style={{ fontWeight: 600 }}>{label}</div>
        <p className="muted" style={{ margin: "0.35rem 0 0", fontSize: "0.9rem" }}>
          {description}
        </p>
      </div>
    </div>
  );
}