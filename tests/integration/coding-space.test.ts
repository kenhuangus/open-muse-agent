import { describe, expect, it } from "vitest";
import { addExpense, totalCents } from "../../packages/coding-space/src/expense-mini.js";

describe("coding space (D4 / FP-15)", () => {
  it("mini-app build smoke via expense helpers", () => {
    const items = addExpense(addExpense([], "Desk", 12000), "Chair", 8000);
    expect(totalCents(items)).toBe(20000);
  });
});
