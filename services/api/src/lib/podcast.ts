import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { stubTts } from "./voice-stub.js";

export async function generatePodcastArtifact(opts: {
  title: string;
  script: string;
  artifactPath: string;
  ownerId: string;
}): Promise<{ path: string; mimeType: string; bytes: number }> {
  const { audio, mimeType } = stubTts(`Podcast: ${opts.title}. ${opts.script}`);
  const dir = join(opts.artifactPath, opts.ownerId, "podcasts");
  await mkdir(dir, { recursive: true });
  const safe = opts.title.replace(/[^\w.-]+/g, "_").slice(0, 64) || "episode";
  const path = join(dir, `${safe}.wav`);
  await writeFile(path, audio);
  return { path, mimeType, bytes: audio.length };
}
