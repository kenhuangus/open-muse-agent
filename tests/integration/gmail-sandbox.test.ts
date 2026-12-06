import { describe, it, expect } from "vitest";
import { summarizeGmailSandbox } from "@open-muse/connectors";

describe("Gmail sandbox summary (C2 / FP-05)", () => {
  it("returns citations for fixture inbox", () => {
    const r = summarizeGmailSandbox();
    expect(r.citations.length).toBeGreaterThan(0);
    expect(r.summary).toContain("msg-1");
    expect(r.citations[0]?.subject).toBeTruthy();
  });
});