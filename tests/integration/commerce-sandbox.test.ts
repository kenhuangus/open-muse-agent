import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { evaluatePurchase } from "../../services/api/src/lib/commerce.js";

describe("commerce sandbox (D1)", () => {
  const prev = process.env.OPEN_MUSE_SPEND_LIMIT_CENTS;

  beforeEach(() => {
    process.env.OPEN_MUSE_SPEND_LIMIT_CENTS = "50000";
  });

  afterEach(() => {
    if (prev === undefined) delete process.env.OPEN_MUSE_SPEND_LIMIT_CENTS;
    else process.env.OPEN_MUSE_SPEND_LIMIT_CENTS = prev;
  });

  it("allows purchase within spend limit (approval-bound)", () => {
    const result = evaluatePurchase(2_500);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(["REQUIRE_APPROVAL", "ALLOW", "ALLOW_WITH_CONSTRAINTS"]).toContain(result.decision);
      expect(result.orderId).toBeTruthy();
    }
  });

  it("denies over-limit spend", () => {
    const result = evaluatePurchase(999_999_999);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.decision).toBe("DENY");
      expect(result.denialReason).toMatch(/exceeds limit/i);
    }
  });
});
