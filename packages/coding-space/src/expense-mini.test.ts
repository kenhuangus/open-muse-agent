import { describe, expect, it } from "vitest";
import { addExpense, totalCents } from "./expense-mini.js";

describe("coding space mini-app (FP-15)", () => {
  it("adds expenses and totals", () => {
    let items = addExpense([], "Coffee", 450);
    items = addExpense(items, "Transit", 275);
    expect(totalCents(items)).toBe(725);
  });
});
