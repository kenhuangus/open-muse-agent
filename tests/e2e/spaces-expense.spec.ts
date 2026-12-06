import { test, expect } from "@playwright/test";

async function openSpaces(page: import("@playwright/test").Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Personal agent" })).toBeVisible();
  // Prove client hydration before tab clicks (controlled inputs need React).
  await page.getByLabel("Message the agent").fill("hydrate");
  await expect(page.getByRole("button", { name: "Send" })).toBeEnabled({ timeout: 30_000 });
  await page.getByRole("button", { name: "Spaces", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Spaces" })).toBeVisible();
}

test.describe("Spaces expense (FP-13)", () => {
  test("persists expense across reload", async ({ page }) => {
    const label = `Taxi ${Date.now()}`;
    await openSpaces(page);
    await expect(page.getByTestId("space-expense")).toBeVisible();

    await page.getByLabel("Expense label").fill(label);
    await page.getByLabel("Expense amount").fill("12.50");
    await page.getByRole("button", { name: "Add expense" }).click();
    await expect(page.getByText("Expense saved")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("expense-list")).toContainText(label);

    await page.reload();
    await openSpaces(page);
    await expect(page.getByTestId("expense-list")).toContainText(label, { timeout: 15_000 });
  });
});
