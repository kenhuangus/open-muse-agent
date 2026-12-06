import { describe, expect, it } from "vitest";
import {
  MEMORY_KINDS,
  MUSE_API_VERSION,
  OPEN_MUSE_API_VERSION,
  SENSITIVITY_LEVELS,
  TASK_STATES,
} from "./constants.js";

describe("shared constants", () => {
  it("pins API version and deprecated alias", () => {
    expect(OPEN_MUSE_API_VERSION).toBe("v1");
    expect(MUSE_API_VERSION).toBe(OPEN_MUSE_API_VERSION);
  });

  it("covers task lifecycle states", () => {
    expect(TASK_STATES).toContain("CREATED");
    expect(TASK_STATES).toContain("COMPLETED");
    expect(TASK_STATES.length).toBeGreaterThanOrEqual(8);
  });

  it("lists memory kinds and sensitivity levels", () => {
    expect(MEMORY_KINDS).toContain("semantic");
    expect(SENSITIVITY_LEVELS).toContain("highly_sensitive");
  });
});