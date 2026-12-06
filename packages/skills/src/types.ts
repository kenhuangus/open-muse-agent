export interface SkillMetadata {
  name: string;
  description: string;
  version?: string;
  permissions?: string[];
  tools?: string[];
  dependencies?: string[];
  [key: string]: unknown;
}

export interface ParsedSkillMd {
  frontmatter: SkillMetadata;
  body: string;
}

export interface LoadedSkill extends ParsedSkillMd {
  rootPath: string;
  skillMdPath: string;
}

export interface SkillListEntry {
  name: string;
  description: string;
  version?: string;
  rootPath: string;
  skillMdPath: string;
}

export interface SkillValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface SkillInstallResult {
  ok: boolean;
  installedPath?: string;
  errors: string[];
}