import { describe, expect, it } from "vitest";
import {
  expectedDevUser,
  signSession,
  verifySessionToken,
} from "../../services/api/src/lib/dev-auth.js";

describe("dev auth (E8)", () => {
  it("defaults expected user to kenhuang", () => {
    delete process.env.OPEN_MUSE_DEV_USER;
    expect(expectedDevUser()).toBe("kenhuang");
  });

  it("round-trips signed session token", () => {
    const token = signSession({ userId: "kenhuang", issuedAt: Date.now() });
    const session = verifySessionToken(token);
    expect(session?.userId).toBe("kenhuang");
  });

  it("rejects tampered token", () => {
    const token = signSession({ userId: "kenhuang", issuedAt: Date.now() });
    expect(verifySessionToken(token + "x")).toBeNull();
  });
});
