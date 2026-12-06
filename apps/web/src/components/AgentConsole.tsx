"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";

type LlmHealth = {
  reachable: boolean;
  baseUrl: string;
  configuredModelId: string;
  resolvedModelId: string | null;
  availableModelIds: string[];
  error?: string;
};

const SUGGESTIONS = [
  "What can you help me with today?",
  "Summarize my top priorities.",
  "Remember that I prefer concise answers.",
];

export function AgentConsole() {
  const [title, setTitle] = useState("New objective");
  const [objective, setObjective] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState<Array<{ role: "user" | "agent"; text: string }>>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [llm, setLlm] = useState<LlmHealth | null>(null);
  const threadRef = useRef<HTMLDivElement>(null);

  const refreshLlm = useCallback(async () => {
    try {
      const h = await apiGet<LlmHealth>("/api/v1/agent/llm");
      setLlm(h);
    } catch {
      setLlm(null);
    }
  }, []);

  useEffect(() => {
    void refreshLlm();
  }, [refreshLlm]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chatLog, chatLoading]);

  async function submitTask(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const task = await apiPost<{ id: string; state: string }>("/api/v1/tasks", {
        title,
        objective,
        runInBackground: true,
      });
      setStatus(`Task queued (${task.state}). Track progress in Tasks.`);
      setObjective("");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  async function sendChat(messageRaw?: string) {
    const message = (messageRaw ?? chatInput).trim();
    if (!message || chatLoading) return;
    setChatLoading(true);
    setChatInput("");
    setChatLog((prev) => [...prev, { role: "user", text: message }]);
    try {
      const res = await apiPost<{ reply: string; modelId: string; source?: string }>(
        "/api/v1/agent/chat",
        { message }
      );
      setChatLog((prev) => [...prev, { role: "agent", text: res.reply }]);
      void refreshLlm();
    } catch (err) {
      const text = err instanceof Error ? err.message : String(err);
      setChatLog((prev) => [...prev, { role: "agent", text }]);
    } finally {
      setChatLoading(false);
    }
  }

  function onComposerSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendChat();
  }

  function onComposerKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendChat();
    }
  }

  return (
    <div className="chat-root">
      <header className="chat-header">
        <h1>Personal agent</h1>
        {llm && (
          <span
            className={`badge ${llm.reachable ? "badge--ok" : "badge--err"}`}
            title={llm.reachable ? llm.baseUrl : llm.error}
          >
            <span aria-hidden>{llm.reachable ? "●" : "○"}</span>
            {llm.reachable
              ? (llm.resolvedModelId ?? llm.configuredModelId)
              : "Spark offline"}
          </span>
        )}
      </header>

      <div className="chat-thread" ref={threadRef} role="log" aria-live="polite" aria-relevant="additions">
        {chatLog.length === 0 && !chatLoading && (
          <div className="chat-welcome">
            <h2>Hi, I&apos;m Open-Muse</h2>
            <p>
              Your local agent on DGX Spark. Ask anything, plan work, or open long-running tasks
              when you need tools and memory.
            </p>
            <div className="chip-row">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => void sendChat(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatLog.map((line, i) => (
          <article
            key={i}
            className={`msg-row msg-row--${line.role === "user" ? "user" : "assistant"}`}
            aria-label={line.role === "user" ? "You" : "Open-Muse"}
          >
            <div className="msg-bubble">
              {line.role === "agent" && <div className="msg-meta">Open-Muse</div>}
              {line.text}
            </div>
          </article>
        ))}

        {chatLoading && (
          <div className="msg-row msg-row--assistant" aria-busy="true" aria-label="Open-Muse is thinking">
            <div className="msg-bubble">
              <div className="msg-meta">Open-Muse</div>
              <div className="typing" aria-hidden>
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="composer-wrap">
        <form className="composer" onSubmit={onComposerSubmit}>
          <textarea
            className="textarea"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={onComposerKeyDown}
            placeholder="Message Open-Muse…"
            disabled={chatLoading}
            rows={1}
            aria-label="Message the agent"
          />
          <button
            type="submit"
            className="composer-send"
            disabled={chatLoading || !chatInput.trim()}
            aria-label="Send"
            title="Send"
          >
            ↑
          </button>
        </form>

        <details className="chat-drawer">
          <summary>Background objective</summary>
          <form onSubmit={submitTask}>
            <div className="field">
              <label htmlFor="task-title">Title</label>
              <input
                id="task-title"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="task-objective">Objective</label>
              <textarea
                id="task-objective"
                className="textarea"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                rows={3}
                required
              />
            </div>
            <div className="form-row">
              <button type="submit" className="btn btn--primary" disabled={loading}>
                {loading ? "Submitting…" : "Run in background"}
              </button>
            </div>
          </form>
          {status && (
            <p className="muted" style={{ marginTop: "0.75rem" }} role="status">
              {status}
            </p>
          )}
        </details>
      </div>
    </div>
  );
}