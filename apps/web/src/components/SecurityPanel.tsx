"use client";

import { useCallback, useEffect, useState } from "react";
import { SENTINEL_BASE, sentinelHealth } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

export function SecurityPanel() {
  const [health, setHealth] = useState<
    { state: "idle" } | { state: "ok"; body: unknown } | { state: "fail"; message: string }
  >({ state: "idle" });

  const checkHealth = useCallback(async () => {
    if (!SENTINEL_BASE) {
      setHealth({ state: "fail", message: "NEXT_PUBLIC_SENTINEL_URL is not set in this web build." });
      return;
    }
    const result = await sentinelHealth();
    if (result.ok) {
      setHealth({ state: "ok", body: result.body });
    } else {
      setHealth({ state: "fail", message: result.message });
    }
  }, []);

  useEffect(() => {
    if (SENTINEL_BASE) void checkHealth();
  }, [checkHealth]);

  const healthUrl = SENTINEL_BASE ? `${SENTINEL_BASE}/health` : null;
  const healthHref =
    typeof window !== "undefined" && SENTINEL_BASE?.startsWith("/")
      ? `${window.location.origin}${SENTINEL_BASE}/health`
      : healthUrl;

  return (
    <PanelChrome
      title="Security"
      lead="Policy enforcement stays outside the agent loop. Pi proposes actions; Sentinel evaluates each request."
    >
      <div className="card">
        <h2 style={{ fontSize: "1.05rem", margin: "0 0 0.5rem" }}>Sentinel boundary</h2>
        <ul className="muted" style={{ margin: 0, paddingLeft: "1.25rem", lineHeight: 1.55 }}>
          <li>Tool calls are sent as <code>ToolActionRequest</code> to Sentinel.</li>
          <li>Responses are allow, deny, or require approval.</li>
          <li>The web UI never bypasses Sentinel.</li>
        </ul>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.05rem", margin: "0 0 0.5rem" }}>Sentinel service</h2>
        {healthUrl ? (
          <>
            <p className="muted" style={{ margin: "0 0 0.75rem" }}>
              <a href={healthHref ?? healthUrl ?? "#"} target="_blank" rel="noopener noreferrer">
                {healthHref ?? healthUrl}
              </a>
            </p>
            {health.state === "ok" && (
              <pre className="code-block" style={{ background: "var(--success-bg)" }}>
                {JSON.stringify(health.body, null, 2)}
              </pre>
            )}
            {health.state === "fail" && <p className="err">{health.message}</p>}
            <button type="button" className="btn btn--ghost" style={{ marginTop: "0.75rem" }} onClick={() => void checkHealth()}>
              Recheck health
            </button>
          </>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            Set <code>NEXT_PUBLIC_SENTINEL_URL</code> at build time for a live health probe.
          </p>
        )}
      </div>
    </PanelChrome>
  );
}