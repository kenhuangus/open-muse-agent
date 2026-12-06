/** Browser uses Next rewrite `/api-backend` (same origin). Server/SSR uses env URL. */
function apiBase(): string {
  if (typeof window !== "undefined") {
    return "/api-backend";
  }
  return process.env.NEXT_PUBLIC_OPEN_MUSE_API_URL ?? "http://localhost:8787";
}

async function readApiError(res: Response): Promise<string> {
  const text = await res.text();
  const trimmed = text.trimStart();
  if (trimmed.startsWith("{")) {
    try {
      const j = JSON.parse(text) as { message?: string; error?: string };
      return j.message ?? j.error ?? text;
    } catch {
      /* fall through */
    }
  }
  if (trimmed.startsWith("<!DOCTYPE") || text.includes("__NEXT_DATA__")) {
    return "UI proxy error on /api-backend. Restart `pnpm --filter @open-muse/web dev` and set OPEN_MUSE_API_URL to the API (e.g. http://127.0.0.1:8787).";
  }
  return text.slice(0, 800);
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(await readApiError(res));
  return res.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readApiError(res));
  return res.json() as Promise<T>;
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readApiError(res));
  return res.json() as Promise<T>;
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readApiError(res));
  return res.json() as Promise<T>;
}

export async function apiDelete<T>(path: string): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, { method: "DELETE" });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export function wsEventsUrl(): string {
  if (typeof window !== "undefined") {
    const host = process.env.NEXT_PUBLIC_OPEN_MUSE_WS_HOST ?? window.location.hostname;
    const port = process.env.NEXT_PUBLIC_OPEN_MUSE_API_PORT ?? "8787";
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${host}:${port}/ws/events`;
  }
  const base = (process.env.NEXT_PUBLIC_OPEN_MUSE_API_URL ?? "http://localhost:8787").replace(
    /^http/,
    "ws"
  );
  return `${base}/ws/events`;
}

/** Browser hits same-origin proxy; server uses env upstream. */
function sentinelClientBase(): string | null {
  if (typeof window !== "undefined") {
    return "/sentinel-backend";
  }
  const fromEnv =
    process.env.OPEN_MUSE_SENTINEL_URL ??
    process.env.SENTINEL_URL ??
    process.env.NEXT_PUBLIC_SENTINEL_URL;
  return fromEnv ? fromEnv.replace(/\/$/, "") : null;
}

export const SENTINEL_BASE = sentinelClientBase();

/** GET when the route may not exist yet (e.g. approvals API). */
export async function apiGetOptional<T>(
  path: string
): Promise<{ ok: true; data: T } | { ok: false; status: number; message: string }> {
  const res = await fetch(`${apiBase()}${path}`, { cache: "no-store" });
  if (!res.ok) {
    const message = await res.text();
    return { ok: false, status: res.status, message };
  }
  return { ok: true, data: (await res.json()) as T };
}

export async function sentinelHealth(): Promise<
  { ok: true; body: unknown } | { ok: false; message: string }
> {
  if (!SENTINEL_BASE) {
    return { ok: false, message: "Set NEXT_PUBLIC_SENTINEL_URL to check Sentinel health." };
  }
  try {
    const res = await fetch(`${SENTINEL_BASE}/health`, { cache: "no-store" });
    if (!res.ok) {
      return { ok: false, message: await res.text() };
    }
    return { ok: true, body: await res.json() };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : String(err) };
  }
}