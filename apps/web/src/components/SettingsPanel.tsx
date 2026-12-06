"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet, apiPatch } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

interface SystemStatus {
  emergencyStop: boolean;
  offlineMode: boolean;
}

const POLL_MS = 10_000;

export function SettingsPanel() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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

  async function setFlag(patch: Partial<SystemStatus>) {
    setSaving(true);
    setError(null);
    try {
      const next = await apiPatch<SystemStatus>("/api/v1/system/flags", patch);
      setStatus((s) => ({ ...s, ...next }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <PanelChrome
      title="Settings"
      lead="Runtime flags stored in Redis (merged with server env). Emergency stop pauses workers and blocks chat."
    >
      {error && <p className="err">{error}</p>}

      <div className="card" style={{ display: "grid", gap: "1.25rem" }}>
        <StatusToggle
          label="Emergency stop"
          description="Halts new chat and pauses background tasks until cleared."
          on={status?.emergencyStop ?? false}
          loading={!status && !error}
          tone="danger"
          disabled={saving}
          onChange={(on) => void setFlag({ emergencyStop: on })}
        />
        <StatusToggle
          label="Offline mode"
          description="Blocks Sentinel network capabilities (HTTP fetch, connectors)."
          on={status?.offlineMode ?? false}
          loading={!status && !error}
          tone="neutral"
          disabled={saving}
          onChange={(on) => void setFlag({ offlineMode: on })}
        />
      </div>

      <p className="muted" style={{ marginTop: "1rem", fontSize: "0.85rem" }}>
        Polls <code>GET /api/v1/system/status</code> every {POLL_MS / 1000}s. Toggle updates{" "}
        <code>PATCH /api/v1/system/flags</code>.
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
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  on: boolean;
  loading: boolean;
  tone: "danger" | "neutral";
  disabled: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start", flexWrap: "wrap" }}>
      <button
        type="button"
        className={`badge ${on ? (tone === "danger" ? "badge--err" : "badge--ok") : ""}`}
        disabled={loading || disabled}
        onClick={() => onChange(!on)}
        aria-pressed={on}
      >
        {loading ? "…" : on ? "On" : "Off"}
      </button>
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontWeight: 600 }}>{label}</div>
        <p className="muted" style={{ margin: "0.35rem 0 0", fontSize: "0.9rem" }}>
          {description}
        </p>
      </div>
    </div>
  );
}