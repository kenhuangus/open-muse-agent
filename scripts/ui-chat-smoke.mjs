/** Smoke: UI proxy + API chat (requires web :3001, API :8787). */
const web = process.env.OPEN_MUSE_WEB_URL ?? "http://127.0.0.1:3001";
const api = process.env.OPEN_MUSE_API_URL ?? "http://127.0.0.1:8787";

async function mustOk(url, init) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(120_000) });
  const text = await res.text();
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}: ${text.slice(0, 400)}`);
  return JSON.parse(text);
}

const health = await mustOk(`${api}/health`);
if (!health.ok) throw new Error("API health not ok");

const llm = await mustOk(`${web}/api-backend/api/v1/agent/llm`);
if (!llm.reachable) throw new Error(`LLM unreachable: ${llm.error ?? "unknown"}`);

const chat = await mustOk(`${web}/api-backend/api/v1/agent/chat`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ message: "Reply in three words: smoke test ok" }),
});

if (!chat.reply) throw new Error(`No reply: ${JSON.stringify(chat)}`);

console.log("ui-chat-smoke OK");
console.log("  llm:", llm.resolvedModelId, "@", llm.baseUrl);
console.log("  reply:", chat.reply.slice(0, 120));