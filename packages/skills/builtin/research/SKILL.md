---
name: research
description: >-
  Gather information from authorized search connectors, academic indexes,
  and local document collections with cited summaries.
version: 0.1.0
permissions:
  - memory.read
  - connector.search
  - network.outbound
tools:
  - web_search
  - memory_search
  - document_read
dependencies: []
---
# Research

Use this skill when the user needs structured investigation across web, academic, or local sources.

## Workflow

1. Clarify the question, scope, and required citation format.
2. Query authorized connectors in read-only mode first.
3. Cross-check important claims across at least two sources when possible.
4. Return a summary with sources, confidence notes, and open gaps.

## Output

- Executive summary (3–6 sentences)
- Key findings as bullet points with citations
- Recommended next steps or data to collect