# Open-Muse architecture

## Overview

Open-Muse is a monorepo personal agent platform:

- **@open-muse/web** — Next.js PWA (white UI)
- **@open-muse/api** — Fastify gateway, WebSocket events, BullMQ workers
- **@open-muse/sentinel** — Out-of-band policy service (deterministic rules; OPA sidecar for Rego)
- **@open-muse/agent-runtime** — Pi SDK session with Sentinel-wrapped tools
- **@open-muse/memory** — PostgreSQL + pgvector hybrid retrieval
- **@open-muse/shared** — Contracts and enums

## Trust boundaries

```mermaid
flowchart LR
  UI[Web PWA] --> API[API + Workers]
  API --> RT[Pi Runtime]
  RT --> LLM[Local LLM]
  RT --> SEN[Sentinel]
  SEN --> OPA[OPA optional]
  API --> DB[(Postgres)]
  API --> R[(Redis)]
  Workers --> ART[Artifact store]
```

The reasoning agent never receives stored credentials. Externally consequential tools call Sentinel before execution.

## Remaining PRD phases

Phases 5–12 from `prd.md` (browser service, connectors, Spaces, multimodal, commerce, etc.) extend this foundation without replacing the vertical slice.