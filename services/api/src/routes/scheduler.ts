import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  SchedulerService,
  SchedulerNotFoundError,
  SchedulerValidationError,
} from "@open-muse/scheduler";

const payloadSchema = z.object({
  title: z.string().min(1),
  objective: z.string().min(1),
  priority: z.number().optional(),
  runInBackground: z.boolean().optional(),
});

const createScheduleSchema = z.object({
  name: z.string().min(1),
  cron: z.string().min(1).optional(),
  naturalSchedule: z.string().min(1).optional(),
  enabled: z.boolean().optional(),
  payload: payloadSchema,
});

export async function registerSchedulerRoutes(
  app: FastifyInstance,
  deps: { scheduler: SchedulerService; defaultOwnerId: string }
): Promise<void> {
  app.get("/api/v1/schedules", async () => {
    return deps.scheduler.schedules.list(deps.defaultOwnerId);
  });

  app.post("/api/v1/schedules", async (req, reply) => {
    const parsed = createScheduleSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    try {
      const job = await deps.scheduler.create({
        ownerId: deps.defaultOwnerId,
        name: parsed.data.name,
        cron: parsed.data.cron ?? null,
        naturalSchedule: parsed.data.naturalSchedule ?? null,
        payload: parsed.data.payload,
        enabled: parsed.data.enabled,
      });
      return reply.status(201).send(job);
    } catch (err) {
      if (err instanceof SchedulerValidationError) {
        return reply.status(400).send({ error: err.code, message: err.message });
      }
      throw err;
    }
  });

  app.delete<{ Params: { id: string } }>("/api/v1/schedules/:id", async (req, reply) => {
    const ok = await deps.scheduler.delete(req.params.id, deps.defaultOwnerId);
    if (!ok) return reply.status(404).send({ error: "not_found" });
    return { deleted: true };
  });

  app.post<{ Params: { id: string } }>("/api/v1/schedules/:id/run", async (req, reply) => {
    try {
      const result = await deps.scheduler.runNow(req.params.id, deps.defaultOwnerId);
      return reply.status(202).send(result);
    } catch (err) {
      if (err instanceof SchedulerNotFoundError) {
        return reply.status(404).send({ error: "not_found" });
      }
      throw err;
    }
  });
}