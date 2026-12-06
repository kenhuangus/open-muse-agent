import type { FastifyInstance } from "fastify";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { createSkillLoader, parseSkillMarkdown } from "@open-muse/skills";

export async function registerSkillRoutes(
  app: FastifyInstance,
  deps: { skillsRoot: string }
): Promise<void> {
  const loader = createSkillLoader();

  app.get("/api/v1/skills", async () => {
    const builtin = await loader.listBuiltin();
    const user = await loader.listFromDirectory(deps.skillsRoot);
    return {
      builtin: builtin.map(({ name, description, version }) => ({
        name,
        description,
        version,
        source: "builtin" as const,
      })),
      user: user.map(({ name, description, version }) => ({
        name,
        description,
        version,
        source: "user" as const,
      })),
    };
  });

  const validateSchema = z.object({
    markdown: z.string().min(1),
  });

  app.post("/api/v1/skills/validate", async (req, reply) => {
    const parsed = validateSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    try {
      const skill = parseSkillMarkdown(parsed.data.markdown);
      const result = loader.validateParsedSkill(skill);
      return result;
    } catch (e) {
      return reply.status(400).send({
        valid: false,
        errors: [e instanceof Error ? e.message : String(e)],
        warnings: [],
      });
    }
  });

  const createSchema = z.object({
    markdown: z.string().min(1),
    overwrite: z.boolean().optional(),
  });

  app.post("/api/v1/skills", async (req, reply) => {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    let skill;
    try {
      skill = parseSkillMarkdown(parsed.data.markdown);
    } catch (e) {
      return reply.status(400).send({
        ok: false,
        errors: [e instanceof Error ? e.message : String(e)],
      });
    }
    const validation = loader.validateParsedSkill(skill);
    if (!validation.valid) {
      return reply.status(400).send({ ok: false, ...validation });
    }
    const destDir = join(deps.skillsRoot, skill.frontmatter.name);
    await mkdir(deps.skillsRoot, { recursive: true });
    if (!parsed.data.overwrite) {
      try {
        const existing = await loader.listFromDirectory(deps.skillsRoot);
        if (existing.some((s) => s.name === skill.frontmatter.name)) {
          return reply.status(409).send({
            ok: false,
            errors: [`skill ${skill.frontmatter.name} already exists`],
          });
        }
      } catch {
        /* empty */
      }
    }
    await mkdir(destDir, { recursive: true });
    await writeFile(join(destDir, "SKILL.md"), parsed.data.markdown, "utf8");
    return reply.status(201).send({
      ok: true,
      name: skill.frontmatter.name,
      path: destDir,
    });
  });
}