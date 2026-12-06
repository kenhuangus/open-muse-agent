import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("functional parity audit (F2)", () => {
  it("every implemented FP row cites a tests/ path", () => {
    const md = readFileSync(join(process.cwd(), "docs/functional-parity.md"), "utf8");
    const rows = md
      .split("\n")
      .filter((line) => /^\| FP-\d+/.test(line) && line.includes("**implemented**"));
    expect(rows.length).toBeGreaterThanOrEqual(20);
    for (const row of rows) {
      expect(row, row).toMatch(/tests\//);
    }
  });
});
