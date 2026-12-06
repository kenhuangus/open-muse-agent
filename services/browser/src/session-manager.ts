import { randomUUID } from "node:crypto";
import type { Browser, BrowserContext, Page } from "playwright";

export interface StoredSession {
  id: string;
  context: BrowserContext;
  page: Page;
  userId: string;
  createdAt: string;
}

export class SessionManager {
  private readonly sessions = new Map<string, StoredSession>();
  private browser: Browser | null = null;

  constructor(private readonly launchBrowser: () => Promise<Browser>) {}

  async ensureBrowser(): Promise<Browser> {
    if (!this.browser) {
      this.browser = await this.launchBrowser();
    }
    return this.browser;
  }

  async createSession(userId: string, viewport?: { width: number; height: number }) {
    const browser = await this.ensureBrowser();
    const context = await browser.newContext(
      viewport ? { viewport } : undefined
    );
    const page = await context.newPage();
    const id = randomUUID();
    const record: StoredSession = {
      id,
      context,
      page,
      userId,
      createdAt: new Date().toISOString(),
    };
    this.sessions.set(id, record);
    return { sessionId: id };
  }

  getSession(sessionId: string): StoredSession | undefined {
    return this.sessions.get(sessionId);
  }

  async closeSession(sessionId: string): Promise<boolean> {
    const session = this.sessions.get(sessionId);
    if (!session) return false;
    await session.context.close();
    this.sessions.delete(sessionId);
    return true;
  }

  async shutdown(): Promise<void> {
    const closes = [...this.sessions.values()].map((s) => s.context.close());
    await Promise.allSettled(closes);
    this.sessions.clear();
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  activeSessionCount(): number {
    return this.sessions.size;
  }
}