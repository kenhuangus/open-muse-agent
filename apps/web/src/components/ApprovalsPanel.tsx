"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGetOptional, apiPost } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

export interface ApprovalRow {
  id: string;
  taskId?: string | null;
  action: Record<string, unknown>;
  status: string;
  expiresAt: string;
  createdAt: string;
}

type LoadState =
  | { kind: "loading" }
  | { kind: "backend_pending" }
  | { kind: "ready"; rows: ApprovalRow[] }
  | { kind: "error"; message: string };

const POLL_MS = 12_000;

export function ApprovalsPanel() {
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  const refresh = useCallback(async () => {
    const result = await apiGetOptional<ApprovalRow[]>("/api/v1/approvals");
    if (!result.ok) {
      if (result.status === 404) {
        setState({ kind: "backend_pending" });
        return;
      }
      setState({ kind: "error", message: result.message || `HTTP ${result.status}` });
      return;
    }
    setState({ kind: "ready", rows: result.data });
  }, []);

  useEffect(() => {
    void refresh();
    const t = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(t);
  }, [refresh]);

  return (
    <PanelChrome
      title="Approvals"
      lead="Tool and external actions that need your decision before the agent continues."
    >
      {state.kind === "loading" && <p className="muted">Loading approvals…</p>}

      {state.kind === "backend_pending" && (
        <div className="card">
          <strong>Approvals API pending</strong>
          <p className="muted" style={{ margin: "0.5rem 0 0" }}>
            When <code>GET /api/v1/approvals</code> is deployed, pending items appear here automatically.
          </p>
        </div>
      )}

      {state.kind === "error" && <p className="err">{state.message}</p>}

      {state.kind === "ready" && state.rows.length === 0 && (
        <p className="muted">No pending approvals.</p>
      )}

      {state.kind === "ready" && state.rows.length > 0 && (
        <ul className="card-list">
          {state.rows.map((row) => (
            <li key={row.id} className="card">
              <ApprovalCard row={row} onDecided={refresh} />
            </li>
          ))}
        </ul>
      )}
    </PanelChrome>
  );
}

function ApprovalCard({ row, onDecided }: { row: ApprovalRow; onDecided: () => void }) {
  const actionSummary =
    typeof row.action?.type === "string"
      ? String(row.action.type)
      : JSON.stringify(row.action).slice(0, 120);

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
        <strong>{row.status}</strong>
        <span className="muted" style={{ fontSize: "0.85rem" }}>
          expires {new Date(row.expiresAt).toLocaleString()}
        </span>
      </div>
      {row.taskId && (
        <div className="muted" style={{ fontSize: "0.9rem", marginTop: 4 }}>
          Task {row.taskId}
        </div>
      )}
      <pre className="code-block">{actionSummary}</pre>
      <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => void apiPost(`/api/v1/approvals/${row.id}/approve`, {}).then(onDecided)}
        >
          Approve
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => void apiPost(`/api/v1/approvals/${row.id}/deny`, {}).then(onDecided)}
        >
          Deny
        </button>
      </div>
    </>
  );
}