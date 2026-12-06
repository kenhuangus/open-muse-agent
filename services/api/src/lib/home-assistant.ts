type DeviceState = { entityId: string; state: string; attributes: Record<string, unknown> };

const sandboxDevices = new Map<string, DeviceState>([
  [
    "light.living_room",
    { entityId: "light.living_room", state: "off", attributes: { friendly_name: "Living Room" } },
  ],
  [
    "switch.office_fan",
    { entityId: "switch.office_fan", state: "off", attributes: { friendly_name: "Office Fan" } },
  ],
]);

export function haGetState(entityId: string): DeviceState | null {
  return sandboxDevices.get(entityId) ?? null;
}

export function haCallService(input: {
  entityId: string;
  service: "turn_on" | "turn_off" | "toggle";
}): DeviceState {
  const current = sandboxDevices.get(input.entityId);
  if (!current) {
    throw new Error(`unknown_entity:${input.entityId}`);
  }
  let next = current.state;
  if (input.service === "turn_on") next = "on";
  else if (input.service === "turn_off") next = "off";
  else next = current.state === "on" ? "off" : "on";
  const updated = { ...current, state: next };
  sandboxDevices.set(input.entityId, updated);
  return updated;
}

export function haListDevices(): DeviceState[] {
  return [...sandboxDevices.values()];
}
