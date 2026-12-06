import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import type { Browser, BrowserContext, Page } from "playwright";
import type { ToolActionRequest, ToolActionResponse } from "@open-muse/shared";
import { buildApp, createSessionManager } from "./app.js";

function allowAll(_req: ToolActionRequest): Promise<ToolActionResponse> {
  return Promise.resolve({
    requestId: _req.requestId,
    decision: "ALLOW",
    auditLogId: "audit-test",
  });
}

function denyAll(req: ToolActionRequest): Promise<ToolActionResponse> {
  return Promise.resolve({
    requestId: req.requestId,
    decision: "DENY",
    denialReason: "test deny",
    auditLogId: "audit-deny",
  });
}

function createMockPage(): Page {
  let currentUrl = "about:blank";
  return {
    url: () => currentUrl,
    title: async () => "Test Page",
    goto: async (url: string) => {
      currentUrl = url;
    },
    screenshot: async () => Buffer.from("fake-png"),
    click: vi.fn(async () => undefined),
    fill: vi.fn(async () => undefined),
    locator: () => ({
      ariaSnapshot: async () => "- button \"Submit\"",
    }),
  } as unknown as Page;
}

function createMockBrowser(): Browser {
  const page = createMockPage();
  const context = {
    newPage: async () => page,
    close: vi.fn(async () => undefined),
  } as unknown as BrowserContext;
  return {
    newContext: async () => context,
    close: vi.fn(async () => undefined),
  } as unknown as Browser;
}

describe("browser service", () => {
  let sessions: ReturnType<typeof createSessionManager>;
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeEach(async () => {
    sessions = createSessionManager(async () => createMockBrowser());
    app = await buildApp({
      serviceName: "open-muse-browser-test",
      sessions,
      evaluateSentinel: allowAll,
    });
  });

  afterEach(async () => {
    await app.close();
    await sessions.shutdown();
  });

  it("GET /health", async () => {
    const res = await app.inject({ method: "GET", url: "/health" });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { ok: boolean; service: string };
    expect(body.ok).toBe(true);
    expect(body.service).toBe("open-muse-browser-test");
  });

  it("POST /v1/session returns sessionId only", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/v1/session",
      payload: { userId: "user-1" },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as Record<string, unknown>;
    expect(body.sessionId).toBeTruthy();
    expect(body).not.toHaveProperty("cookies");
    expect(body).not.toHaveProperty("storageState");
  });

  it("POST /v1/navigate calls sentinel and returns snapshot", async () => {
    const evaluateSentinel = vi.fn(allowAll);
    await app.close();
    await sessions.shutdown();
    sessions = createSessionManager(async () => createMockBrowser());
    app = await buildApp({
      serviceName: "open-muse-browser-test",
      sessions,
      evaluateSentinel,
    });

    const sessionRes = await app.inject({
      method: "POST",
      url: "/v1/session",
      payload: { userId: "user-1" },
    });
    const { sessionId } = sessionRes.json() as { sessionId: string };

    const navRes = await app.inject({
      method: "POST",
      url: "/v1/navigate",
      payload: {
        sessionId,
        url: "https://example.com",
        agentId: "agent-1",
        userId: "user-1",
      },
    });
    expect(navRes.statusCode).toBe(200);
    expect(evaluateSentinel).toHaveBeenCalledOnce();
    const navBody = navRes.json() as {
      url: string;
      snapshot: string;
      title: string;
    };
    expect(navBody.url).toBe("https://example.com");
    expect(navBody.snapshot).toContain("Submit");
    expect(navBody).not.toHaveProperty("cookies");
  });

  it("POST /v1/navigate denies when sentinel denies", async () => {
    await app.close();
    await sessions.shutdown();
    sessions = createSessionManager(async () => createMockBrowser());
    app = await buildApp({
      serviceName: "open-muse-browser-test",
      sessions,
      evaluateSentinel: denyAll,
    });

    const sessionRes = await app.inject({
      method: "POST",
      url: "/v1/session",
      payload: { userId: "user-1" },
    });
    const { sessionId } = sessionRes.json() as { sessionId: string };

    const navRes = await app.inject({
      method: "POST",
      url: "/v1/navigate",
      payload: {
        sessionId,
        url: "https://example.com",
        agentId: "agent-1",
        userId: "user-1",
      },
    });
    expect(navRes.statusCode).toBe(403);
    expect(navRes.json()).toMatchObject({ error: "policy_denied" });
  });

  it("GET /v1/screenshot returns base64 png", async () => {
    const sessionRes = await app.inject({
      method: "POST",
      url: "/v1/session",
      payload: { userId: "user-1" },
    });
    const { sessionId } = sessionRes.json() as { sessionId: string };

    const shotRes = await app.inject({
      method: "GET",
      url: `/v1/screenshot?sessionId=${sessionId}`,
    });
    expect(shotRes.statusCode).toBe(200);
    const body = shotRes.json() as { imageBase64: string; mimeType: string };
    expect(body.mimeType).toBe("image/png");
    expect(body.imageBase64).toBe(Buffer.from("fake-png").toString("base64"));
    expect(body).not.toHaveProperty("cookies");
  });

  it("POST /v1/click and /v1/type require policy", async () => {
    const evaluateSentinel = vi.fn(allowAll);
    await app.close();
    await sessions.shutdown();
    sessions = createSessionManager(async () => createMockBrowser());
    app = await buildApp({
      serviceName: "open-muse-browser-test",
      sessions,
      evaluateSentinel,
    });

    const sessionRes = await app.inject({
      method: "POST",
      url: "/v1/session",
      payload: { userId: "user-1" },
    });
    const { sessionId } = sessionRes.json() as { sessionId: string };

    const clickRes = await app.inject({
      method: "POST",
      url: "/v1/click",
      payload: {
        sessionId,
        selector: "#go",
        agentId: "agent-1",
        userId: "user-1",
      },
    });
    expect(clickRes.statusCode).toBe(200);
    expect(clickRes.json()).toHaveProperty("snapshot");

    const typeRes = await app.inject({
      method: "POST",
      url: "/v1/type",
      payload: {
        sessionId,
        selector: "input",
        text: "hello",
        agentId: "agent-1",
        userId: "user-1",
      },
    });
    expect(typeRes.statusCode).toBe(200);
    expect(evaluateSentinel).toHaveBeenCalledTimes(2);
  });
});