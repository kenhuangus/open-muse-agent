import { describe, it, expect } from "vitest";
import { draftCalendarInvite } from "@open-muse/connectors";

describe("Calendar sandbox draft (C3 / FP-06)", () => {
  it("builds tentative invite with availability", () => {
    const r = draftCalendarInvite({
      title: "Planning sync",
      participants: ["a@example.com", "b@example.com"],
      durationMinutes: 45,
    });
    expect(r.draft.status).toBe("tentative");
    expect(r.draft.durationMinutes).toBe(45);
    expect(r.draft.availability.every((a) => a.free)).toBe(true);
  });
});