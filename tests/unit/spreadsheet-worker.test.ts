import { describe, it, expect } from "vitest";
import { analyzeSpreadsheetCsv } from "../../services/api/src/artifacts/formats.js";

describe("spreadsheet analysis (B4)", () => {
  it("sums numeric columns from CSV", () => {
    const csv = ["name,amount,qty", "alpha,10.5,2", "beta,4.5,3", "gamma,5,1"].join("\n");
    const r = analyzeSpreadsheetCsv(csv);
    expect(r.rowCount).toBe(3);
    expect(r.columns).toEqual(["name", "amount", "qty"]);
    expect(r.numericTotals.amount).toBe(20);
    expect(r.numericTotals.qty).toBe(6);
    expect(r.summary).toContain("Rows: 3");
  });
});