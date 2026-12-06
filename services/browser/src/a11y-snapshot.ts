import type { Page } from "playwright";

/** Text-only accessibility snapshot for the model — no cookies or storage. */
export async function captureAccessibilitySnapshot(page: Page): Promise<string> {
  try {
    return await page.locator("body").ariaSnapshot();
  } catch {
    return page.evaluate(
      `(() => {
        const body = document.body;
        if (!body) return "";
        return body.innerText.slice(0, 80000);
      })()`
    );
  }
}