import { test, expect } from "@playwright/test";

test.describe("Spaces business (FP-14)", () => {
  test("dashboard reads authorized stub metrics", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Personal agent" })).toBeVisible();
    await page.getByLabel("Message the agent").fill("hydrate");
    await expect(page.getByRole("button", { name: "Send" })).toBeEnabled({ timeout: 30_000 });
    await page.getByRole("button", { name: "Spaces", exact: true }).click();
    await expect(page.getByTestId("space-business")).toBeVisible();
    await expect(page.getByTestId("business-metrics")).toBeVisible();
    await expect(page.getByTestId("biz-revenue")).toContainText("$");
  });
});
