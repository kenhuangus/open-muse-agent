import { describe, expect, it } from "vitest";
import { parseMemoryCreateBody } from "../../services/api/src/schemas/memory.js";
import { MEMORY_KINDS, SENSITIVITY_LEVELS } from "@open-muse/shared";

describe("memory create parse", () => {
  it("accepts a valid payload and applies defaults", () => {
    const parsed = parseMemoryCreateBody({
      kind: "semantic",
      content: "Ken prefers local inference on DGX Spark.",
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.namespace).toBe("personal");
    expect(parsed.data.sensitivity).toBe("personal");
    expect(parsed.data.trusted).toBe(true);
  });

  it("rejects empty content", () => {
    const parsed = parseMemoryCreateBody({ kind: "working", content: "" });
    expect(parsed.success).toBe(false);
  });

  it("rejects unknown kind and sensitivity values", () => {
    expect(
      parseMemoryCreateBody({ kind: "unknown", content: "x" }).success
    ).toBe(false);
    expect(
      parseMemoryCreateBody({
        kind: MEMORY_KINDS[0],
        content: "x",
        sensitivity: "top_secret",
      }).success
    ).toBe(false);
    expect(SENSITIVITY_LEVELS).toContain("secret");
  });
});