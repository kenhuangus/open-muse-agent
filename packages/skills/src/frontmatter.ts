import { parse as parseYaml } from "yaml";
import type { ParsedSkillMd, SkillMetadata } from "./types.js";

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

function asString(value: unknown): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return undefined;
}

function asStringArray(value: unknown): string[] | undefined {
  if (Array.isArray(value)) {
    const items = value
      .map((item) => asString(item))
      .filter((item): item is string => item !== undefined);
    return items.length > 0 ? items : undefined;
  }
  const single = asString(value);
  return single ? [single] : undefined;
}

export function normalizeSkillMetadata(raw: Record<string, unknown>): SkillMetadata {
  const name = asString(raw.name);
  const description = asString(raw.description);
  if (!name || !description) {
    throw new Error("SKILL.md frontmatter must include name and description");
  }

  const metadata: SkillMetadata = {
    ...raw,
    name,
    description,
  };

  const version = asString(raw.version);
  if (version) {
    metadata.version = version;
  }

  const permissions = asStringArray(raw.permissions);
  if (permissions) {
    metadata.permissions = permissions;
  }

  const tools = asStringArray(raw.tools);
  if (tools) {
    metadata.tools = tools;
  }

  const dependencies = asStringArray(raw.dependencies);
  if (dependencies) {
    metadata.dependencies = dependencies;
  }

  return metadata;
}

export function parseSkillMarkdown(content: string): ParsedSkillMd {
  const match = FRONTMATTER_RE.exec(content);
  if (!match) {
    throw new Error("SKILL.md must begin with YAML frontmatter delimited by ---");
  }

  const yamlBlock = match[1];
  const body = match[2].trimStart();

  let parsed: unknown;
  try {
    parsed = parseYaml(yamlBlock);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Invalid YAML frontmatter: ${message}`);
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("SKILL.md frontmatter must be a YAML mapping");
  }

  const frontmatter = normalizeSkillMetadata(parsed as Record<string, unknown>);
  return { frontmatter, body };
}