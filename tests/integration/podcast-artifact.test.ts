import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { generatePodcastArtifact } from "../../services/api/src/lib/podcast.js";

describe("podcast artifact (D7 / FP-19)", () => {
  let root: string;

  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), "open-muse-podcast-"));
  });

  afterAll(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it("writes a valid audio file", async () => {
    const artifact = await generatePodcastArtifact({
      title: "Morning Brief",
      script: "Markets opened mixed.",
      artifactPath: root,
      ownerId: "owner",
    });
    expect(artifact.bytes).toBeGreaterThan(44);
    expect(artifact.mimeType).toBe("audio/wav");
    const buf = await readFile(artifact.path);
    expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
  });
});
