import { describe, expect, it } from "vitest";
import {
  buildClickRequest,
  buildNavigateRequest,
  buildTypeRequest,
  BROWSER_TOOL_ID,
} from "./browser-actions.js";

describe("browser action requests", () => {
  const ctx = { agentId: "a", userId: "u", taskId: "11111111-1111-1111-1111-111111111111" };

  it("builds navigate request for sentinel", () => {
    const req = buildNavigateRequest(ctx, "https://example.com");
    expect(req.toolId).toBe(BROWSER_TOOL_ID);
    expect(req.actionType).toBe("browser_navigate");
    expect(req.targetResource).toBe("https://example.com");
    expect(req.requiredCapabilities).toContain("network:http");
  });

  it("builds click request without typed secrets", () => {
    const req = buildClickRequest(ctx, "#btn", "https://example.com/page");
    expect(req.actionType).toBe("browser_click");
    expect(req.parameters).toEqual({ selector: "#btn" });
  });

  it("builds type request with character count only", () => {
    const req = buildTypeRequest(ctx, "input", "secret-text", "https://example.com");
    expect(req.actionType).toBe("browser_type");
    expect(req.parameters).toEqual({ selector: "input", characterCount: 11 });
    expect(req.parameters).not.toHaveProperty("text");
  });
});