---
name: document_generation
description: >-
  Produce structured documents, reports, and exports aligned with user
  templates and organizational style constraints.
version: 0.1.0
permissions:
  - artifact.write
  - memory.read
tools:
  - document_compose
  - template_render
  - export_pdf
  - export_docx
dependencies: []
---
# Document generation

Use when the user needs polished written deliverables stored as artifacts.

## Workflow

1. Collect audience, format (memo, report, brief), length, and tone.
2. Pull relevant memories and prior artifacts; cite internal sources when used.
3. Draft with headings, tables, and appendices as appropriate.
4. Run a consistency pass for terminology, dates, and numbers.
5. Save the artifact and offer export formats the runtime supports.

## Quality checks

- Use complete sentences and explicit section titles.
- Flag assumptions and missing data instead of inventing facts.
- Match any user-provided template structure verbatim when supplied.