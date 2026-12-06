import { describe, expect, it } from "vitest";
import { haCallService, haGetState } from "../../services/api/src/lib/home-assistant.js";

describe("home assistant sandbox (D8 / FP-20)", () => {
  it("reads state and applies authorized command", () => {
    const before = haGetState("light.living_room");
    expect(before).toBeTruthy();
    const after = haCallService({ entityId: "light.living_room", service: "turn_on" });
    expect(after.state).toBe("on");
    expect(haGetState("light.living_room")?.state).toBe("on");
    haCallService({ entityId: "light.living_room", service: "turn_off" });
  });
});
