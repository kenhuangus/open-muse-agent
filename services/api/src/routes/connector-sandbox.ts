import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  draftCalendarInvite,
  summarizeGmailSandbox,
  validateMcpImportConfig,
} from "@open-muse/connectors";

export async function registerConnectorSandboxRoutes(app: FastifyInstance): Promise<void> {
  app.get("/api/v1/connectors/gmail/sandbox/summary", async () => {
    return { mode: "sandbox", ...summarizeGmailSandbox() };
  });

  const calendarSchema = z.object({
    title: z.string().min(1),
    participants: z.array(z.string().email()).min(1),
    durationMinutes: z.number().int().positive().optional(),
  });

  app.post("/api/v1/connectors/google_calendar/sandbox/draft", async (req, reply) => {
    const parsed = calendarSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    return { mode: "sandbox", ...draftCalendarInvite(parsed.data) };
  });

  app.post("/api/v1/connectors/mcp_import/validate", async (req, reply) => {
    const result = validateMcpImportConfig(req.body);
    if (!result.valid) return reply.status(400).send(result);
    return result;
  });
}