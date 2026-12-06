import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  analyzeSpreadsheetCsv,
  writeArtifactDocx,
  writeArtifactPdf,
} from "../artifacts/formats.js";
import { writeArtifactMarkdown } from "../artifacts/store.js";

export async function registerArtifactRoutes(
  app: FastifyInstance,
  deps: { artifactPath: string; defaultOwnerId: string }
): Promise<void> {
  const exportSchema = z.object({
    title: z.string().min(1),
    body: z.string().min(1),
    formats: z.array(z.enum(["markdown", "pdf", "docx"])).min(1),
    taskId: z.string().uuid().optional(),
  });

  app.post("/api/v1/artifacts/export", async (req, reply) => {
    const parsed = exportSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const { title, body, formats, taskId } = parsed.data;
    const created = [];
    for (const format of formats) {
      if (format === "markdown") {
        created.push(
          await writeArtifactMarkdown({
            basePath: deps.artifactPath,
            ownerId: deps.defaultOwnerId,
            taskId: taskId ?? "00000000-0000-0000-0000-000000000000",
            title,
            markdown: `# ${title}\n\n${body}\n`,
          })
        );
      } else if (format === "pdf") {
        created.push(
          await writeArtifactPdf({
            basePath: deps.artifactPath,
            ownerId: deps.defaultOwnerId,
            taskId,
            title,
            body,
          })
        );
      } else {
        created.push(
          await writeArtifactDocx({
            basePath: deps.artifactPath,
            ownerId: deps.defaultOwnerId,
            taskId,
            title,
            body,
          })
        );
      }
    }
    return reply.status(201).send({ artifacts: created });
  });

  const sheetSchema = z.object({
    csv: z.string().min(1),
    title: z.string().optional(),
  });

  app.post("/api/v1/artifacts/analyze-spreadsheet", async (req, reply) => {
    const parsed = sheetSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const analysis = analyzeSpreadsheetCsv(parsed.data.csv);
    const artifact = await writeArtifactMarkdown({
      basePath: deps.artifactPath,
      ownerId: deps.defaultOwnerId,
      taskId: "00000000-0000-0000-0000-000000000000",
      title: parsed.data.title ?? "Spreadsheet analysis",
      markdown: `# Spreadsheet analysis\n\n${analysis.summary}\n\n\`\`\`json\n${JSON.stringify(analysis.numericTotals, null, 2)}\n\`\`\`\n`,
    });
    return { analysis, artifact };
  });
}