import { mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  createSkillLoader,
  parseSkillMarkdown,
  builtinSkillsDirectory,
} from "./index.js";

describe("parseSkillMarkdown", () => {
  it("parses YAML frontmatter and body", () => {
    const content = `---
name: demo-skill
description: A demonstration skill for unit tests.
version: 1.0.0
permissions:
  - memory.read
---
# Demo

Instructions here.
`;
    const parsed = parseSkillMarkdown(content);
    expect(parsed.frontmatter.name).toBe("demo-skill");
    expect(parsed.frontmatter.permissions).toEqual(["memory.read"]);
    expect(parsed.body).toContain("# Demo");
  });

  it("rejects missing frontmatter", () => {
    expect(() => parseSkillMarkdown("# No frontmatter")).toThrow(/frontmatter/);
  });
});

describe("SkillLoader", () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
  });

  async function makeTempSkill(
    name: string,
    extraYaml = ""
  ): Promise<string> {
    const root = await mkdtemp(path.join(os.tmpdir(), "open-muse-skill-"));
    tempDirs.push(root);
    const skillDir = path.join(root, name);
    await mkdir(skillDir, { recursive: true });
    await writeFile(
      path.join(skillDir, "SKILL.md"),
      `---
name: ${name}
description: Valid skill used in automated tests for Open-Muse.
${extraYaml}---
# ${name}

Body text.
`,
      "utf8"
    );
    return skillDir;
  }

  it("lists builtin skills", async () => {
    const loader = createSkillLoader();
    const builtins = await loader.listBuiltin();
    const names = builtins.map((s) => s.name);
    expect(names).toEqual([
      "browser_automation",
      "document_generation",
      "research",
    ]);
    expect(builtinSkillsDirectory()).toMatch(/packages[\\/]skills[\\/]builtin$/);
  });

  it("validates a correct skill directory", async () => {
    const loader = createSkillLoader();
    const dir = await makeTempSkill("valid-skill");
    const result = await loader.validateDirectory(dir);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("fails validation for invalid name", async () => {
    const loader = createSkillLoader();
    const dir = await makeTempSkill("INVALID");
    const result = await loader.validateDirectory(dir);
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toMatch(/name must be lowercase/);
  });

  it("installs a skill into a target root", async () => {
    const loader = createSkillLoader();
    const source = await makeTempSkill("install-me");
    const targetRoot = await mkdtemp(path.join(os.tmpdir(), "open-muse-skills-root-"));
    tempDirs.push(targetRoot);

    const install = await loader.installFromDirectory(source, targetRoot);
    expect(install.ok).toBe(true);
    expect(install.installedPath).toBe(path.join(targetRoot, "install-me"));

    const listed = await loader.listFromDirectory(targetRoot);
    expect(listed.map((s) => s.name)).toEqual(["install-me"]);
  });
});