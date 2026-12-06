import { describe, expect, it } from "vitest";
import { isValidCron, nextCronRun } from "./cron.js";

describe("cron", () => {
  it("accepts valid 5-field cron", () => {
    expect(isValidCron("0 9 * * 1")).toBe(true);
    expect(isValidCron("*/15 * * * *")).toBe(true);
  });

  it("rejects invalid cron", () => {
    expect(isValidCron("not a cron")).toBe(false);
    expect(isValidCron("0 9 * *")).toBe(false);
  });

  it("computes next run after a reference time", () => {
    const from = new Date("2026-01-05T08:00:00.000Z");
    const next = nextCronRun("0 9 * * *", from);
    expect(next.getTime()).toBeGreaterThan(from.getTime());
    const hourDiff = (next.getTime() - from.getTime()) / (60 * 60 * 1000);
    expect(hourDiff).toBeGreaterThan(0);
    expect(hourDiff).toBeLessThan(25);
  });
});