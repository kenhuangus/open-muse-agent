import { test, expect } from "@playwright/test";

test.describe("Connectors sandbox UI (C1)", () => {
  test("shows sandbox mode banner", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Personal agent" })).toBeVisible();
    await page.getByRole("button", { name: "Connectors", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Connectors" })).toBeVisible();
    await expect(page.getByTestId("sandbox-banner")).toContainText("Sandbox mode");
  });
});