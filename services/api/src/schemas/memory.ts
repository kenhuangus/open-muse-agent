import { MEMORY_KINDS, SENSITIVITY_LEVELS } from "@open-muse/shared";
import { z } from "zod";

export const memoryCreateSchema = z.object({
  kind: z.enum(MEMORY_KINDS),
  namespace: z.string().default("personal"),
  content: z.string().min(1),
  sensitivity: z.enum(SENSITIVITY_LEVELS).default("personal"),
  trusted: z.boolean().default(true),
});

export type MemoryCreateInput = z.infer<typeof memoryCreateSchema>;

export function parseMemoryCreateBody(body: unknown) {
  return memoryCreateSchema.safeParse(body);
}