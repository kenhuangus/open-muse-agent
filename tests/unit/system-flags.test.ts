import { beforeEach, describe, it, expect, vi } from "vitest";
import { SystemFlags } from "../../services/api/src/lib/system-flags.js";

function mockRedis(store = new Map<string, string>()) {
  return {
    mget: vi.fn(async (...keys: string[]) => keys.map((k) => store.get(k) ?? null)),
    set: vi.fn(async (key: string, val: string) => {
      store.set(key, val);
      return "OK";
    }),
  };
}

describe("SystemFlags", () => {
  beforeEach(() => {
    delete process.env.OPEN_MUSE_E2E;
    delete process.env.OPEN_MUST_E2E;
  });

  it("reads redis overrides ahead of env defaults", async () => {
    const redis = mockRedis(new Map([["open-muse:flags:emergency_stop", "1"]]));
    const flags = new SystemFlags(redis as never);
    const got = await flags.get();
    expect(got.emergencyStop).toBe(true);
  });

  it("persists offline toggle", async () => {
    const store = new Map<string, string>();
    const redis = mockRedis(store);
    const flags = new SystemFlags(redis as never);
    const got = await flags.set({ offlineMode: true });
    expect(got.offlineMode).toBe(true);
    expect(store.get("open-muse:flags:offline_mode")).toBe("1");
  });
});