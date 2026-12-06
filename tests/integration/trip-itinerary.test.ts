import { describe, expect, it } from "vitest";
import { buildTripItinerary } from "../../services/api/src/lib/itinerary.js";

describe("trip itinerary (D3 / FP-12)", () => {
  it("builds a multi-day markdown plan", () => {
    const plan = buildTripItinerary({ destination: "Lisbon", days: 3, interests: ["food", "museums"] });
    expect(plan.days).toHaveLength(3);
    expect(plan.markdown).toContain("# Lisbon itinerary");
    expect(plan.markdown).toContain("## Day 2");
  });
});
