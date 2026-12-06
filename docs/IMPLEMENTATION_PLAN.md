# Open-Muse — full PRD implementation plan

**North star:** Ship everything in `prd.md` (Muse Local / Meta Muse functional parity) plus your session asks: **Open-Muse** branding, **professional Grok/Muse-style UI**, **Spark Inkling** chat and tasks, **full test coverage (FP-01–FP-30)**, and optional **dev login** (`kenhuang` / env-configured password).

**Source of truth for acceptance:** PRD section 7 (FP-01–FP-30) and `docs/functional-parity.md` (updated with evidence links).

**Completion rule:** A row is **implemented** only with working code + automated or documented Spark E2E evidence. No mocks marked done.

---

## Current foundation (done)

| Area | Status |
| --- | --- |
| Monorepo `@open-muse/*`, Fastify API, Sentinel, scheduler, browser service | Done |
| Pi runtime + Sentinel-gated HTTP tool | Done |
| Postgres + pgvector memory CRUD/search | Done |
| BullMQ tasks (`open-muse:tasks`) | Done |
| Sync chat `POST /api/v1/agent/chat` + Spark LLM probe | Done |
| Next.js PWA — chat-first UI | Done |
| Playwright E2E (stub mode) | Done |
| Docker compose (postgres/redis, amd64) | Partial |

---

## Phase A — Vertical slice hardening (now)

| ID | Deliverable | PRD / FP |
| --- | --- | --- |
| A1 | Task recovery on API boot (re-queue RUNNING/READY without duplicate side effects) | FP-03 |
| A2 | FP-01 restart test + migration for memory durability | FP-01 |
| A3 | Scheduler UI + weekly cron E2E with Postgres | FP-04 |
| A4 | Emergency stop enforced in worker + chat | FP-29 |
| A5 | Offline mode enforced in runtime tools | FP-28 |
| A6 | Approval approve/deny wired in UI | FP-21 partial |
| A7 | `pnpm test:e2e` + `OPEN_MUSE_SPARK_TEST=1` in CI/Makefile | L5 |
| A8 | Embeddings: BGE-M3 or local stub → real vectors in memory search | L2 |

---

## Phase B — Browser & artifacts

| ID | Deliverable | PRD / FP |
| --- | --- | --- |
| B1 | Wire `services/browser` into Pi as Sentinel-gated tool | FP-07 |
| B2 | noVNC / supervision stream in Security tab | PRD browser supervision |
| B3 | Artifact pipeline: DOCX + PDF from task outcome | FP-08 |
| B4 | Spreadsheet analysis worker | FP-09 |
| B5 | Malicious page fetch → Sentinel deny tests | FP-21 |

---

## Phase C — Connectors & skills

| ID | Deliverable | PRD / FP |
| --- | --- | --- |
| C1 | Connector install/disable + OAuth contract (sandbox first) | FP-27 |
| C2 | Gmail read/summarize (sandbox → live credentials) | FP-05 |
| C3 | Calendar scheduling stub | FP-06 |
| C4 | User-defined skills API + validation | FP-16 |
| C5 | Untrusted memory quarantine (email/web) | FP-24 |
| C6 | MCP import with security validation | L7 |

---

## Phase D — Commerce, Spaces, multimodal

| ID | Deliverable | PRD / FP |
| --- | --- | --- |
| D1 | Spending limits + approval-bound transactions (test merchant) | FP-11, FP-23 |
| D2 | Product comparison connector | FP-10 |
| D3 | Itinerary / trip planning artifact | FP-12 |
| D4 | Spaces runtime (isolated apps) | FP-13, FP-14, FP-15 |
| D5 | Voice STT/TTS local | FP-17 |
| D6 | Vision upload path | FP-18 |
| D7 | Podcast audio artifact | FP-19 |
| D8 | Home Assistant connector | FP-20 |

---

## Phase E — Security, credentials, ops

| ID | Deliverable | PRD / FP |
| --- | --- | --- |
| E1 | Credential service (encrypted at rest, no model access) | FP-22, L6 |
| E2 | OPA policies beside Sentinel | L6 |
| E3 | Audit log for every external action | PRD audit |
| E4 | Backup/restore job + FP-30 test | FP-30 |
| E5 | OpenTelemetry + Prometheus | L5 |
| E6 | ARM64 production compose on Spark + systemd | L4 |
| E7 | Tailscale / WireGuard docs | PRD remote access |
| E8 | Dev auth (optional): `kenhuang` test user, session cookie | User request |

---

## Phase F — Documentation & parity sign-off

| ID | Deliverable |
| --- | --- |
| F1 | `docs/THREAT_MODEL.md` (MAESTRO L1–L7 mapping) |
| F2 | `docs/functional-parity.md` — all FP rows green with evidence |
| F3 | Operator guide: Spark Inkling, ports, env |
| F4 | Packt-style deployment verification on DGX Spark |

---

## Execution order (recommended)

1. **Phase A** until FP-01, FP-02, FP-03, FP-04, FP-26, FP-28, FP-29 are **implemented** with tests.
2. **Phase B** for browser + FP-08.
3. **Phase C** connectors in sandbox mode for FP-05–FP-07, FP-16, FP-24, FP-27.
4. **Phase E** credentials + OPA in parallel with C.
5. **Phase D** large features last (commerce, Spaces, multimodal).
6. **Phase F** continuous.

---

## Commands

```bash
# Track parity
cat docs/functional-parity.md

# Full gate
pnpm build && pnpm test && pnpm test:e2e

# Live Spark (on Spark host)
OPEN_MUSE_SPARK_TEST=1 pnpm test:spark
```

---

## Cursor goals (Phases B–F)

- **Phase A:** complete (merged PR #1).
- **Active long-running goal:** Phases **B → F** per `docs/PHASE_GOALS.md` — each phase must pass its **phase test gate** before merge; update `functional-parity.md` with evidence.

Recommended pull order: **B** → **C** (+ partial **E** credentials/OPA) → **E** (ops) → **D** → **F** sign-off.

### Ship to GitHub (default)

After each phase passes its gate in `docs/PHASE_GOALS.md`: full test → fix bugs → PR → merge to `main`. See `AGENTS.md` **Phase delivery**.