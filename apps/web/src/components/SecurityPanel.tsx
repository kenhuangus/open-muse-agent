"use client";

import { useCallback, useEffect, useState } from "react";
import { SENTINEL_BASE, apiGet, apiPost, sentinelHealth } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

type BrowserHealth =
  | { ok: true; configured: true; upstream: unknown }
  | { ok: false; configured: boolean; message?: string };

export function SecurityPanel() {
  const [health, setHealth] = useState<
    { state: "idle" } | { state: "ok"; body: unknown } | { state: "fail"; message: string }
  >({ state: "idle" });
  const [browserHealth, setBrowserHealth] = useState<BrowserHealth | null>(null);
  const [sessionId, setSessionId] = useState("");
  const [navUrl, setNavUrl] = useState("https://example.com");
  const [shot, setShot] = useState<{ mimeType: string; imageBase64: string } | null>(null);
  const [browserError, setBrowserError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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

  const refreshBrowserHealth = useCallback(async () => {
    try {
      const data = await apiGet<BrowserHealth>("/api/v1/browser/health");
      setBrowserHealth(data);
    } catch (e) {
      setBrowserHealth({
        ok: false,
        configured: true,
        message: e instanceof Error ? e.message : String(e),
      });
    }
  }, []);

  useEffect(() => {
    if (SENTINEL_BASE) void checkHealth();
    void refreshBrowserHealth();
  }, [checkHealth, refreshBrowserHealth]);

  const healthUrl = SENTINEL_BASE ? `${SENTINEL_BASE}/health` : null;

  async function createSession() {
    setBusy(true);
    setBrowserError(null);
    try {
      const res = await apiPost<{ sessionId: string }>("/api/v1/browser/session", {});
      setSessionId(res.sessionId);
    } catch (e) {
      setBrowserError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function navigateAndCapture() {
    if (!sessionId) return;
    setBusy(true);
    setBrowserError(null);
    try {
      await apiPost("/api/v1/browser/navigate", { sessionId, url: navUrl });
      const data = await apiGet<{ mimeType: string; imageBase64: string }>(
        `/api/v1/browser/screenshot?sessionId=${encodeURIComponent(sessionId)}`
      );
      setShot(data);
    } catch (e) {
      setBrowserError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function refreshShot() {
    if (!sessionId) return;
    setBusy(true);
    setBrowserError(null);
    try {
      const data = await apiGet<{ mimeType: string; imageBase64: string }>(
        `/api/v1/browser/screenshot?sessionId=${encodeURIComponent(sessionId)}`
      );
      setShot(data);
    } catch (e) {
      setBrowserError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <PanelChrome
      title="Security"
      lead="Policy enforcement stays outside the agent loop. Pi proposes actions; Sentinel evaluates each request."
    >
      <div className="card">
        <h2 style={{ fontSize: "1.05rem", margin: "0 0 0.5rem" }}>Sentinel boundary</h2>
        <ul className="muted" style={{ margin: 0, paddingLeft: "1.25rem", lineHeight: 1.55 }}>
          <li>
            Tool calls are sent as <code>ToolActionRequest</code> to Sentinel.
          </li>
          <li>Responses are allow, deny, or require approval.</li>
          <li>The web UI never bypasses Sentinel.</li>
        </ul>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.05rem", margin: "0 0 0.5rem" }}>Sentinel service</h2>
        {healthUrl ? (
          <>
            <p className="muted" style={{ margin: "0 0 0.75rem" }}>
              <a href={healthUrl ?? "#"} target="_blank" rel="noopener noreferrer">
                {healthUrl}
              </a>
            </p>
            {health.state === "ok" && (
              <pre className="code-block" style={{ background: "var(--success-bg)" }}>
                {JSON.stringify(health.body, null, 2)}
              </pre>
            )}
            {health.state === "fail" && <p className="err">{health.message}</p>}
            <button
              type="button"
              className="btn btn--ghost"
              style={{ marginTop: "0.75rem" }}
              onClick={() => void checkHealth()}
            >
              Recheck health
            </button>
          </>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            Set <code>NEXT_PUBLIC_SENTINEL_URL</code> at build time for a live health probe.
          </p>
        )}
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.05rem", margin: "0 0 0.5rem" }}>Browser supervision</h2>
        <p className="muted" style={{ margin: "0 0 0.75rem", fontSize: "0.9rem" }}>
          Live Playwright session screenshots (Phase B2). Requires{" "}
          <code>OPEN_MUSE_BROWSER_URL</code> on the API and the browser service on :8790.
        </p>
        {browserHealth && (
          <pre className="code-block" style={{ marginBottom: "0.75rem" }}>
            {JSON.stringify(browserHealth, null, 2)}
          </pre>
        )}
        {browserError && <p className="err">{browserError}</p>}
        <div className="form-row" style={{ marginBottom: "0.75rem" }}>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => void refreshBrowserHealth()}>
            Recheck browser
          </button>
          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => void createSession()}>
            New session
          </button>
        </div>
        <div className="field">
          <label htmlFor="browser-session">Session ID</label>
          <input
            id="browser-session"
            className="input"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            placeholder="UUID from New session"
          />
        </div>
        <div className="field">
          <label htmlFor="browser-url">Navigate URL</label>
          <input
            id="browser-url"
            className="input"
            value={navUrl}
            onChange={(e) => setNavUrl(e.target.value)}
          />
        </div>
        <div className="form-row">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            disabled={busy || !sessionId}
            onClick={() => void navigateAndCapture()}
          >
            Navigate &amp; capture
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            disabled={busy || !sessionId}
            onClick={() => void refreshShot()}
          >
            Refresh screenshot
          </button>
        </div>
        {shot && (
          <img
            alt="Browser session screenshot"
            src={`data:${shot.mimeType};base64,${shot.imageBase64}`}
            style={{
              marginTop: "1rem",
              width: "100%",
              borderRadius: "12px",
              border: "1px solid var(--border)",
            }}
          />
        )}
      </div>
    </PanelChrome>
  );
}