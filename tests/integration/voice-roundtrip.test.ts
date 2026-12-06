import { describe, expect, it } from "vitest";
import { voiceRoundtrip } from "../../services/api/src/lib/voice-stub.js";

describe("voice roundtrip stub (D5 / FP-17)", () => {
  it("audio in → text out → TTS bytes", () => {
    const result = voiceRoundtrip(Buffer.from("fake-audio"));
    expect(result.transcript).toMatch(/open-muse stub stt/i);
    expect(result.audioOut.length).toBeGreaterThan(44);
    expect(result.audioOut.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(result.mimeType).toBe("audio/wav");
    expect(result.backend).toBe("stub");
  });
});
