"use client";

import { useState } from "react";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

interface MemoryHit {
  memory: { id: string; content: string; kind: string };
  score: number;
}

export function MemoryPanel() {
  const [content, setContent] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MemoryHit[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  async function remember(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    try {
      await apiPost("/api/v1/memories", {
        kind: "preference",
        content,
        namespace: "personal",
        trusted: true,
        sensitivity: "personal",
      });
      setContent("");
      setMessage("Saved. Preference memories survive restarts.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : String(err));
    }
  }

  async function search(e: React.FormEvent) {
    e.preventDefault();
    const hits = await apiGet<MemoryHit[]>(
      `/api/v1/memories/search?q=${encodeURIComponent(query)}`
    );
    setResults(hits);
  }

  async function remove(id: string) {
    await apiDelete(`/api/v1/memories/${id}`);
    setResults((r) => r.filter((x) => x.memory.id !== id));
  }

  return (
    <PanelChrome
      title="Memory manager"
      lead="Preferences and facts the agent can recall across sessions. Search uses semantic retrieval on Spark."
    >
      <form onSubmit={remember}>
        <div className="field">
          <label htmlFor="memory-content">Remember preference</label>
          <input
            id="memory-content"
            className="input"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn--primary">
          Save memory
        </button>
      </form>
      {message && <p className="success-banner">{message}</p>}

      <form onSubmit={search} className="form-row" style={{ marginTop: "1.5rem" }}>
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search memories"
        />
        <button type="submit" className="btn btn--ghost">
          Search
        </button>
      </form>

      <ul className="card-list" style={{ marginTop: "1rem" }}>
        {results.map((hit) => (
          <li key={hit.memory.id} className="card">
            <span className="muted" style={{ fontSize: "0.82rem" }}>
              {hit.memory.kind}
            </span>
            <p style={{ margin: "0.35rem 0" }}>{hit.memory.content}</p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => remove(hit.memory.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </PanelChrome>
  );
}