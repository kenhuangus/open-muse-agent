import { describe, expect, it } from "vitest";
import { compareProducts, PRODUCT_COMPARE_FIXTURES } from "../../services/api/src/lib/product-compare.js";

describe("product compare (D2 / FP-10)", () => {
  it("picks lowest price across multi-merchant fixtures", () => {
    const result = compareProducts(PRODUCT_COMPARE_FIXTURES);
    expect(result.offers).toHaveLength(3);
    expect(result.bestMerchant).toBe("BetaBuy");
    expect(result.bestPriceCents).toBe(18450);
    expect(result.savingsVsHighestCents).toBeGreaterThan(0);
  });
});
