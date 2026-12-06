import {
  cp,
  mkdir,
  readdir,
  readFile,
  stat,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseSkillMarkdown } from "./frontmatter.js";
import type {
  LoadedSkill,
  SkillInstallResult,
  SkillListEntry,
  SkillValidationResult,
} from "./types.js";

const SKILL_MD = "SKILL.md";
const NAME_RE = /^[a-z][a-z0-9_-]*$/;

export function builtinSkillsDirectory(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, "..", "builtin");
}

async function pathIsDirectory(p: string): Promise<boolean> {
  try {
    const s = await stat(p);
    return s.isDirectory();
  } catch {
    return false;
  }
}

async function readSkillMd(skillDir: string): Promise<string> {
  return readFile(path.join(skillDir, SKILL_MD), "utf8");
}

export class SkillLoader {
  async loadFromDirectory(skillDir: string): Promise<LoadedSkill> {
    const absolute = path.resolve(skillDir);
    const skillMdPath = path.join(absolute, SKILL_MD);
    const content = await readSkillMd(absolute);
    const parsed = parseSkillMarkdown(content);
    return {
      ...parsed,
      rootPath: absolute,
      skillMdPath,
    };
  }

  async listFromDirectory(skillsRoot: string): Promise<SkillListEntry[]> {
    const root = path.resolve(skillsRoot);
    if (!(await pathIsDirectory(root))) {
      return [];
    }

    const entries = await readdir(root, { withFileTypes: true });
    const skills: SkillListEntry[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }
      const skillDir = path.join(root, entry.name);
      const skillMdPath = path.join(skillDir, SKILL_MD);
      try {
        const content = await readFile(skillMdPath, "utf8");
        const { frontmatter } = parseSkillMarkdown(content);
        skills.push({
          name: frontmatter.name,
          description: frontmatter.description,
          version: frontmatter.version,
          rootPath: skillDir,
          skillMdPath,
        });
      } catch {
        // skip directories without a valid SKILL.md
      }
    }

    return skills.sort((a, b) => a.name.localeCompare(b.name));
  }

  validateParsedSkill(
    parsed: ReturnType<typeof parseSkillMarkdown>
  ): SkillValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const { frontmatter, body } = parsed;

    if (!NAME_RE.test(frontmatter.name)) {
      errors.push(
        "name must be lowercase kebab/snake case starting with a letter"
      );
    }

    if (frontmatter.description.length < 10) {
      warnings.push("description is shorter than 10 characters");
    }

    if (!body.trim()) {
      warnings.push("SKILL.md body is empty after frontmatter");
    }

    if (frontmatter.permissions?.length === 0) {
      warnings.push("permissions is an empty list");
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  async validateDirectory(skillDir: string): Promise<SkillValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    const absolute = path.resolve(skillDir);
    if (!(await pathIsDirectory(absolute))) {
      return {
        valid: false,
        errors: [`not a directory: ${absolute}`],
        warnings: [],
      };
    }

    let content: string;
    try {
      content = await readSkillMd(absolute);
    } catch {
      return {
        valid: false,
        errors: [`missing ${SKILL_MD} in ${absolute}`],
        warnings: [],
      };
    }

    let parsed;
    try {
      parsed = parseSkillMarkdown(content);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { valid: false, errors: [message], warnings: [] };
    }

    const inner = this.validateParsedSkill(parsed);
    errors.push(...inner.errors);
    warnings.push(...inner.warnings);
    return { valid: errors.length === 0, errors, warnings };
  }

  async installFromDirectory(
    sourceDir: string,
    targetRoot: string,
    options: { overwrite?: boolean } = {}
  ): Promise<SkillInstallResult> {
    const validation = await this.validateDirectory(sourceDir);
    if (!validation.valid) {
      return { ok: false, errors: validation.errors };
    }

    const loaded = await this.loadFromDirectory(sourceDir);
    const destDir = path.join(path.resolve(targetRoot), loaded.frontmatter.name);

    try {
      await stat(destDir);
      if (!options.overwrite) {
        return {
          ok: false,
          errors: [`skill already installed at ${destDir}; pass overwrite: true`],
        };
      }
    } catch {
      // destination does not exist
    }

    await mkdir(path.dirname(destDir), { recursive: true });
    await cp(path.resolve(sourceDir), destDir, { recursive: true, force: true });

    return { ok: true, installedPath: destDir, errors: [] };
  }

  async listBuiltin(): Promise<SkillListEntry[]> {
    return this.listFromDirectory(builtinSkillsDirectory());
  }
}

export function createSkillLoader(): SkillLoader {
  return new SkillLoader();
}