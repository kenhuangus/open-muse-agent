import { test, expect } from "@playwright/test";

test.describe("Browser supervision (B2)", () => {
  test("Security tab shows browser supervision section", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Security", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Security" })).toBeVisible();
    await expect(page.getByText("Browser supervision")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("button", { name: "New session" })).toBeVisible();
    await expect(page.getByLabel("Session ID")).toBeVisible();
  });
});