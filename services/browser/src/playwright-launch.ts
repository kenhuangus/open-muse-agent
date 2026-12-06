import { chromium, type Browser } from "playwright";

/** Launch Chromium for ARM64/AMD64 — binaries from `playwright install chromium`. */
export async function launchChromiumBrowser(): Promise<Browser> {
  return chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
}