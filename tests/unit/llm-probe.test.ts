import { describe, expect, it } from "vitest";
import { resolveModelId } from "../../services/api/src/lib/llm-probe.js";

describe("resolveModelId", () => {
  it("prefers exact configured id", () => {
    expect(resolveModelId("inkling-2-mini-pi", ["other", "inkling-2-mini-pi"])).toBe(
      "inkling-2-mini-pi"
    );
  });

  it("prefers inkling-pi when configured id names Pi", () => {
    expect(
      resolveModelId("inkling-2-mini-pi", ["inkling-2-mini", "inkling-pi"])
    ).toBe("inkling-pi");
  });

  it("matches inkling alias on Spark", () => {
    expect(resolveModelId("inkling-2-mini-pi", ["gguf-inkling-2-mini-pi-q6"])).toBe(
      "gguf-inkling-2-mini-pi-q6"
    );
  });

  it("falls back to first model", () => {
    expect(resolveModelId("missing", ["alpha", "beta"])).toBe("alpha");
  });
});