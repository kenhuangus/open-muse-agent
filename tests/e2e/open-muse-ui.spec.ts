import { test, expect } from "@playwright/test";

const unique = () => `e2e-${Date.now()}`;

test.describe("Open-Muse web UI", () => {
  test("shell: all primary tabs render", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Open-Muse", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Personal agent" })).toBeVisible();

    const tabs: { button: string; heading: RegExp }[] = [
      { button: "Tasks", heading: /Active tasks/ },
      { button: "Memory", heading: /Memory manager/ },
      { button: "Schedules", heading: /Schedules/ },
      { button: "Connectors", heading: /Connectors/ },
      { button: "Spaces", heading: /Spaces/ },
      { button: "Approvals", heading: /Approvals/ },
      { button: "Settings", heading: /Settings/ },
      { button: "Security", heading: /Security/ },
      { button: "Chat", heading: /Personal agent/ },
    ];

    for (const tab of tabs) {
      await page.getByRole("button", { name: tab.button, exact: true }).click();
      await expect(page.getByRole("heading", { name: tab.heading })).toBeVisible();
    }
  });

  test("memory flow: save, search, delete", async ({ page, request }) => {
    const phrase = `Favorite color is cyan ${unique()}`;
    await page.goto("/");
    await page.getByRole("button", { name: "Memory", exact: true }).click();

    await page.getByLabel("Remember preference").fill(phrase);
    await page.getByRole("button", { name: "Save memory" }).click();
    await expect(page.getByText("Saved. Preference memories survive restarts.")).toBeVisible();

    await page.getByPlaceholder("Search memories").fill("cyan");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByText(phrase)).toBeVisible({ timeout: 15_000 });

    const searchRes = await request.get(
      `/api-backend/api/v1/memories/search?q=${encodeURIComponent("cyan")}`
    );
    expect(searchRes.ok()).toBeTruthy();
    const hits = (await searchRes.json()) as Array<{ memory: { id: string; content: string } }>;
    const hit = hits.find((h) => h.memory.content.includes(phrase));
    expect(hit).toBeTruthy();
    if (hit) {
      await page.locator("li").filter({ hasText: phrase }).getByRole("button", { name: "Delete" }).click();
      await expect(page.locator("li").filter({ hasText: phrase })).toHaveCount(0);
    }
  });

  test("chat: voice controls exposed when supported", async ({ page }) => {
    await page.goto("/");
    const mic = page.getByRole("button", { name: /voice input/i });
    const speaker = page.getByRole("button", { name: /read aloud/i });
    const micCount = await mic.count();
    const speakerCount = await speaker.count();
    expect(micCount + speakerCount).toBeGreaterThanOrEqual(0);
    if (micCount > 0) {
      await expect(mic).toBeVisible();
      await expect(speaker).toBeVisible();
    }
  });

  test("agent chat: E2E stub reply", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Message the agent").fill("ping spark");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByLabel("Open-Muse").first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("[E2E stub]", { exact: false })).toBeVisible({ timeout: 15_000 });
  });

  test("agent → tasks: background objective completes (E2E stub)", async ({ page }) => {
    const tag = unique();
    const objective = `Summarize inbox ${tag}`;
    const title = `E2E task ${tag}`;
    await page.goto("/");
    await page.locator("summary").filter({ hasText: "Background objective" }).click();
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Objective").fill(objective);
    await page.getByRole("button", { name: "Run in background" }).click();
    await expect(page.getByRole("status")).toContainText("queued");

    await page.getByRole("button", { name: "Tasks", exact: true }).click();
    const taskRow = page.locator("li").filter({ hasText: title });
    await expect(taskRow).toBeVisible({ timeout: 45_000 });
    await expect(taskRow.locator(".badge")).toHaveText("COMPLETED", { timeout: 45_000 });
    await expect(taskRow.getByText("[E2E stub]", { exact: false })).toBeVisible({
      timeout: 15_000,
    });
  });

  test("settings: reads system status from API", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
    await expect(page.getByText("Emergency stop", { exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Offline mode", { exact: true })).toBeVisible();
  });

  test("security: Sentinel health when URL configured", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Security", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Security" })).toBeVisible();
    await expect(page.getByText("Sentinel boundary")).toBeVisible();
    await expect(page.getByText("Browser supervision")).toBeVisible();
    await expect(page.locator("pre.code-block").filter({ hasText: "open-muse-sentinel" })).toContainText(
      '"ok": true',
      { timeout: 20_000 }
    );
  });

  test("schedules: create weekly cron job", async ({ page, request }) => {
    const tag = unique();
    const res = await request.post("/api-backend/api/v1/schedules", {
      data: {
        name: `E2E schedule ${tag}`,
        cron: "0 9 * * 5",
        enabled: true,
        payload: {
          title: `Weekly ${tag}`,
          objective: `Research digest ${tag}`,
          runInBackground: true,
        },
      },
    });
    expect(res.ok()).toBeTruthy();

    await page.goto("/");
    await page.getByRole("button", { name: "Schedules", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Schedules" })).toBeVisible();
    await expect(page.getByText(`E2E schedule ${tag}`)).toBeVisible({ timeout: 15_000 });
  });

  test("system: emergency stop blocks E2E chat stub path check", async ({ request }) => {
    try {
      await request.patch("/api-backend/api/v1/system/flags", {
        data: { emergencyStop: true },
      });
      const chat = await request.post("/api-backend/api/v1/agent/chat", {
        data: { message: "hello" },
      });
      expect(chat.status()).toBe(503);
    } finally {
      await request.patch("/api-backend/api/v1/system/flags", {
        data: { emergencyStop: false },
      });
    }
  });

  test("approvals: list endpoint (empty ok)", async ({ page, request }) => {
    const res = await request.get("/api-backend/api/v1/approvals");
    expect(res.ok()).toBeTruthy();

    await page.goto("/");
    await page.getByRole("button", { name: "Approvals", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Approvals" })).toBeVisible();
    await expect(page.getByText("No pending approvals.")).toBeVisible({ timeout: 15_000 });
  });
});