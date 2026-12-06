# Open-Muse threat model (MAESTRO L1–L7)

Product: **Open-Muse** · Spec: `prd.md` §9 · Companion: OWASP Agentic AI / AIVSS scoring when assessing findings.

## Trust summary

The reasoning model never holds raw credentials or unrestricted shell. Externally consequential actions pass through **Sentinel** (and optional OPA Rego). Memory from untrusted sources is quarantined. Spend and network are capability-gated.

## Layer map

| Layer | Focus | Open-Muse controls | Primary repo paths |
| --- | --- | --- | --- |
| **L1 — Foundation Models** | Model supply chain, prompt injection into weights/tools | Local Inkling only by default; no cloud LLM fallback; tool outputs treated as untrusted text | `packages/agent-runtime/`, `services/api/src/lib/llm-probe.ts`, Spark `LLM_*` / `SPARK_LLM_*` env |
| **L2 — Data Operations** | Memory poison, artifact exfil, backup integrity | pgvector memory + `trustedOnly`; quarantine preference writes; encrypted credential ciphertext; backup/restore of owner subset | `packages/memory/`, `packages/credentials/`, `services/api/src/lib/backup.ts`, `services/api/src/db/migrations/` |
| **L3 — Agent Frameworks** | Tool misuse, plan runaway, skill injection | Pi session + Sentinel-wrapped browser tools; skills validation; task checkpoints / recovery | `packages/agent-runtime/`, `packages/skills/`, `services/api/src/workers/`, `services/api/src/tasks/recovery.ts` |
| **L4 — Deployment Infrastructure** | Host escape, open ports, weak overlays | Docker Compose (ARM64 overlay); systemd units; bind DB/Redis privately; Tailscale/WireGuard docs | `infrastructure/docker/`, `infrastructure/systemd/`, `docs/REMOTE_ACCESS.md`, `docs/OPERATOR.md` |
| **L5 — Evaluation and Observability** | Blind ops, silent policy fails | Functional parity matrix + e2e/unit/integration; Prometheus `/metrics`; audit sink on evaluate | `docs/functional-parity.md`, `tests/`, `services/api/src/lib/metrics.ts`, `services/sentinel/src/audit.ts` |
| **L6 — Security and Compliance** | AuthZ bypass, secret leak to model | Sentinel policy + OPA Rego mirror; credential vault agent-safe metadata; emergency stop / offline flags; optional `kenhuang` dev auth | `services/sentinel/`, `services/sentinel/opa/policies/open_muse.rego`, `packages/credentials/`, `services/api/src/lib/system-flags.ts`, `services/api/src/lib/dev-auth.ts` |
| **L7 — Agent Ecosystem** | Connector/MCP/commerce/IoT abuse | Sandbox connectors; MCP import validation; commerce spend limits; HA sandbox; Spaces isolated state | `packages/connectors/`, `services/api/src/routes/phase-d.ts`, `services/api/src/routes/connector-sandbox.ts`, `apps/web/src/components/SpacesPanel.tsx` |

## High-priority abuse cases → controls

| Abuse case | Control | Evidence |
| --- | --- | --- |
| Model requests raw secrets | `credential_access` DENY; agent-safe vault API | `tests/security/credential-isolation.test.ts` |
| Shell / bash tool | Policy DENY | `tests/unit/sentinel-policy.test.ts` |
| Over-budget purchase | Spend limit DENY | `tests/integration/commerce-sandbox.test.ts` |
| `file:` / localhost browse | Navigate DENY | `tests/integration/browser-tool.test.ts`, OPA bundle |
| Untrusted email → preference memory | Quarantine + `trustedOnly` | `tests/integration/memory-quarantine.test.ts` |
| Hostile MCP manifest | Import validation reject | `tests/unit/mcp-import-validation.test.ts` |
| Operator emergency | Flags + worker pause + chat 503 | E2E system flag test |

## Residual risk

- Vision/voice/podcast server paths are **stubs** with documented swap env (`OPEN_MUSE_VOICE_BACKEND`, `OPEN_MUSE_VISION_BACKEND`); production models must be threat-reviewed before enablement.
- Dev auth (`OPEN_MUSE_DEV_AUTH=1`) is for trusted overlays only.
- Full AIVSS numeric scoring of each finding is out of band; use this map as the architectural baseline.
