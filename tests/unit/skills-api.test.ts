import { describe, it, expect } from "vitest";
import { createSkillLoader, parseSkillMarkdown } from "@open-muse/skills";

describe("skills API validation (C4)", () => {
  const loader = createSkillLoader();

  it("accepts a valid SKILL.md", () => {
    const md = `---
name: research-digest
description: Summarize weekly research papers for the user
permissions:
  - network:http
---

# Research digest

Run every Friday.
`;
    const parsed = parseSkillMarkdown(md);
    const result = loader.validateParsedSkill(parsed);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects invalid skill name", () => {
    const md = `---
name: Bad Name!
description: This description is long enough to pass
---

Body text here.
`;
    const parsed = parseSkillMarkdown(md);
    const result = loader.validateParsedSkill(parsed);
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toMatch(/name/i);
  });
});