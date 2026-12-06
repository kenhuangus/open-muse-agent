import { defineTool } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { randomUUID } from "node:crypto";

const navigateSchema = Type.Object({
  url: Type.String({ description: "HTTPS URL to open in the automation browser" }),
});

export interface BrowserNavigateResult {
  sessionId: string;
  url: string;
  title: string;
  snapshot: string;
}

export async function ensureBrowserSession(
  browserBaseUrl: string,
  userId: string,
  sessionIdRef: { current?: string }
): Promise<string> {
  if (sessionIdRef.current) return sessionIdRef.current;
  const root = browserBaseUrl.replace(/\/$/, "");
  const res = await fetch(`${root}/v1/session`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) {
    throw new Error(`Browser session failed: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as { sessionId: string };
  sessionIdRef.current = data.sessionId;
  return data.sessionId;
}

export async function browserNavigate(params: {
  browserBaseUrl: string;
  userId: string;
  agentId: string;
  taskId?: string;
  sessionIdRef: { current?: string };
  url: string;
}): Promise<BrowserNavigateResult> {
  const sessionId = await ensureBrowserSession(
    params.browserBaseUrl,
    params.userId,
    params.sessionIdRef
  );
  const root = params.browserBaseUrl.replace(/\/$/, "");
  const res = await fetch(`${root}/v1/navigate`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      sessionId,
      userId: params.userId,
      agentId: params.agentId,
      taskId: params.taskId,
      requestId: randomUUID(),
      url: params.url,
    }),
    signal: AbortSignal.timeout(120_000),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Browser navigate denied or failed: ${res.status} ${text.slice(0, 500)}`);
  }
  return JSON.parse(text) as BrowserNavigateResult;
}

const clickSchema = Type.Object({
  selector: Type.String({ description: "CSS selector to click" }),
});

const typeSchema = Type.Object({
  selector: Type.String({ description: "CSS selector of input" }),
  text: Type.String({ description: "Text to type into the field" }),
});

async function browserAction(
  deps: {
    browserBaseUrl: string;
    userId: string;
    agentId: string;
    taskId?: string;
    sessionIdRef: { current?: string };
  },
  path: "click" | "type",
  body: Record<string, unknown>
): Promise<{ url: string; snapshot: string }> {
  const sessionId = await ensureBrowserSession(
    deps.browserBaseUrl,
    deps.userId,
    deps.sessionIdRef
  );
  const root = deps.browserBaseUrl.replace(/\/$/, "");
  const res = await fetch(`${root}/v1/${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      sessionId,
      userId: deps.userId,
      agentId: deps.agentId,
      taskId: deps.taskId,
      requestId: randomUUID(),
      ...body,
    }),
    signal: AbortSignal.timeout(60_000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Browser ${path} failed: ${res.status} ${text.slice(0, 400)}`);
  return JSON.parse(text) as { url: string; snapshot: string };
}

/** Navigate + click + type tools sharing one browser session (FP-07 form flows). */
export function createBrowserTools(deps: {
  browserBaseUrl: string;
  userId: string;
  agentId: string;
  taskId?: string;
}) {
  const sessionIdRef: { current?: string } = {};
  const shared = { ...deps, sessionIdRef };

  const navigate = defineTool({
    name: "openmuse_browser_navigate",
    label: "Browser navigate",
    description:
      "Open a URL in the Open-Muse Playwright browser (Sentinel-gated). Returns page title and accessibility snapshot.",
    parameters: navigateSchema,
    async execute(_toolCallId, params) {
      try {
        const result = await browserNavigate({
          ...shared,
          url: params.url,
        });
        const preview = result.snapshot.slice(0, 24_000);
        return {
          content: [
            {
              type: "text",
              text: `Title: ${result.title}\nURL: ${result.url}\n\nA11y snapshot:\n${preview}`,
            },
          ],
          details: { kind: "ok" as const, sessionId: result.sessionId },
        };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        return {
          content: [{ type: "text", text: msg }],
          details: { kind: "ok" as const, sessionId: sessionIdRef.current ?? "" },
          isError: true,
        };
      }
    },
  });

  const click = defineTool({
    name: "openmuse_browser_click",
    label: "Browser click",
    description: "Click a CSS selector in the active Playwright session (Sentinel-gated).",
    parameters: clickSchema,
    async execute(_toolCallId, params) {
      try {
        const result = await browserAction(shared, "click", { selector: params.selector });
        return {
          content: [
            {
              type: "text",
              text: `Clicked ${params.selector}\nURL: ${result.url}\n\n${result.snapshot.slice(0, 16_000)}`,
            },
          ],
          details: { kind: "ok" as const, sessionId: sessionIdRef.current ?? "" },
        };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        return {
          content: [{ type: "text", text: msg }],
          details: { kind: "ok" as const, sessionId: sessionIdRef.current ?? "" },
          isError: true,
        };
      }
    },
  });

  const type = defineTool({
    name: "openmuse_browser_type",
    label: "Browser type",
    description: "Fill a form field in the active Playwright session (Sentinel-gated).",
    parameters: typeSchema,
    async execute(_toolCallId, params) {
      try {
        const result = await browserAction(shared, "type", {
          selector: params.selector,
          text: params.text,
        });
        return {
          content: [
            {
              type: "text",
              text: `Typed into ${params.selector}\nURL: ${result.url}\n\n${result.snapshot.slice(0, 16_000)}`,
            },
          ],
          details: { kind: "ok" as const, sessionId: sessionIdRef.current ?? "" },
        };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        return {
          content: [{ type: "text", text: msg }],
          details: { kind: "ok" as const, sessionId: sessionIdRef.current ?? "" },
          isError: true,
        };
      }
    },
  });

  return [navigate, click, type];
}

/** @deprecated use createBrowserTools */
export function createBrowserNavigateTool(deps: {
  browserBaseUrl: string;
  userId: string;
  agentId: string;
  taskId?: string;
}) {
  return createBrowserTools(deps)[0]!;
}