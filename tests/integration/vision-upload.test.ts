import { describe, expect, it } from "vitest";
import { describeImage } from "../../services/api/src/lib/vision.js";

describe("vision upload (D6 / FP-18)", () => {
  it("describes uploaded image bytes", () => {
    const pngish = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    const result = describeImage({
      filename: "scene.png",
      mimeType: "image/png",
      bytes: pngish,
    });
    expect(result.description).toMatch(/scene\.png/);
    expect(result.bytes).toBe(pngish.length);
  });
});
