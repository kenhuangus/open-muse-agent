import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ArtifactRecord } from "@open-muse/shared";

export async function writeArtifactMarkdown(input: {
  basePath: string;
  ownerId: string;
  taskId: string;
  title: string;
  markdown: string;
}): Promise<ArtifactRecord> {
  const id = randomUUID();
  const dir = join(input.basePath, input.ownerId);
  await mkdir(dir, { recursive: true });
  const fileName = `${id}.md`;
  const storagePath = join(dir, fileName);
  const buf = Buffer.from(input.markdown, "utf8");
  await writeFile(storagePath, buf);
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const now = new Date().toISOString();
  return {
    id,
    ownerId: input.ownerId,
    taskId: input.taskId,
    type: "markdown",
    title: input.title,
    mimeType: "text/markdown",
    storagePath,
    sha256,
    version: 1,
    provenance: { sources: [], createdBy: "agent" },
    createdAt: now,
    updatedAt: now,
  };
}