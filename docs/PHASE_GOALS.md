# Open-Muse — Phases B–F goals & test gates

**North star:** `prd.md` · **Plan:** `docs/IMPLEMENTATION_PLAN.md` · **Parity matrix:** `docs/functional-parity.md`

**Rule:** A phase is **done** only when every deliverable in that phase has code **and** its phase test gate is green. Update `functional-parity.md` with evidence links before merge.

### Default ship protocol (every phase)

When a phase’s test gate is **fully green** and defects are fixed:

1. `pnpm build && pnpm db:migrate && pnpm test && pnpm test:e2e` (add `OPEN_MUSE_SPARK_TEST=1 pnpm test:spark` on Spark when LLM paths changed).
2. Update `docs/functional-parity.md` and `docs/STATUS.md`.
3. Branch `feat/phase-<letter>-<short-name>` → commit (human author only, no agent trailers) → `git push` → open PR → **`gh pr merge`** into `main` → delete branch.
4. Do **not** leave a phase “done” only on disk; **GitHub `main` is the default delivery surface** for each completed phase.

Incremental work **inside** a phase may use smaller PRs, but the phase is not complete until the full gate above passes and merges once (or a final merge PR closes the phase).

## Cross-cutting — Professional UI & voice (ongoing)

| ID | Deliverable | Notes |
| --- | --- | --- |
| UX1 | Professional, accessible shell (typography, spacing, light/dark, mobile nav) | PRD §24 |
| UX2 | Chat composer with clear affordances, errors, and loading states | |
| V1 | **Audio input** — Web Speech API mic in chat (local browser STT) | Upgradable to Whisper service (D5) |
| V2 | **Audio output** — Read-aloud via `speechSynthesis` (local TTS) | Upgradable to Kokoro/backend (D5) |

### UX / voice test gate

| Test | Type | Pass criteria |
| --- | --- | --- |
| `tests/unit/voice-prefs.test.ts` | unit | Voice prefs round-trip |
| `tests/e2e/open-muse-ui.spec.ts` | e2e | Voice input + read-aloud controls visible when supported |
| Manual | a11y | Keyboard reachability for mic/speaker/send |

---

**Global commands (run after every phase):**

```bash
pnpm build
pnpm db:migrate
pnpm test
pnpm test:e2e
# On Spark when touching live LLM:
OPEN_MUSE_SPARK_TEST=1 pnpm test:spark
```

---

## Phase B — Browser & artifacts

| ID | Deliverable | FP |
| --- | --- | --- |
| B1 | Wire `services/browser` into Pi as Sentinel-gated tool | FP-07 |
| B2 | Browser supervision (screenshot stream / noVNC) in Security tab | PRD §6 |
| B3 | Artifact pipeline: DOCX + PDF from task outcome | FP-08 |
| B4 | Spreadsheet analysis worker (CSV/XLSX → summary artifact) | FP-09 |
| B5 | Malicious / policy-blocked fetch coverage | FP-21 |

### Phase B test gate

| Test | Type | Pass criteria |
| --- | --- | --- |
| `tests/integration/browser-tool.test.ts` | integration | Browser service health; Sentinel denies disallowed navigation URL |
| `tests/e2e/browser-supervision.spec.ts` | e2e | Security tab shows live screenshot or supervision URL when browser session active |
| `tests/integration/artifact-docx-pdf.test.ts` | integration | Task/API produces valid DOCX + PDF (magic bytes, non-empty body) |
| `tests/unit/spreadsheet-worker.test.ts` | unit | Sample XLSX → expected totals in artifact JSON |
| `tests/unit/sentinel-policy.test.ts` | unit | Injection-style `http_get` to `file:` / internal hosts → DENY |
| FP-07, FP-08, FP-09 rows | matrix | **implemented** with file paths |

---

## Phase C — Connectors & skills

| ID | Deliverable | FP |
| --- | --- | --- |
| C1 | OAuth + install flow (sandbox credentials) | FP-27 |
| C2 | Gmail read/summarize (sandbox mailbox) | FP-05 |
| C3 | Calendar scheduling stub (create/hold event draft) | FP-06 |
| C4 | User-defined skills API + validation | FP-16 |
| C5 | Untrusted memory quarantine (connector/web sources) | FP-24 |
| C6 | MCP import with security validation | L7 |

### Phase C test gate

| Test | Type | Pass criteria |
| --- | --- | --- |
| `tests/integration/gmail-sandbox.test.ts` | integration | Summarize fixture inbox; citations in response |
| `tests/integration/calendar-sandbox.test.ts` | integration | Availability + draft invite JSON |
| `tests/unit/skills-api.test.ts` | unit | Import SKILL.md; reject invalid manifest |
| `tests/integration/memory-quarantine.test.ts` | integration | Untrusted `source.trusted=false` not promoted to preference |
| `tests/unit/mcp-import-validation.test.ts` | unit | Rejects hostile MCP manifest |
| `tests/e2e/connectors-oauth.spec.ts` | e2e | Connector install UI (sandbox mode banner) |
| FP-05, FP-06, FP-16, FP-24, FP-27 rows | matrix | **implemented** where not credential-blocked |

---

## Phase D — Commerce, Spaces, multimodal

| ID | Deliverable | FP |
| --- | --- | --- |
| D1 | Test-merchant checkout + approval-bound spend | FP-11, FP-23 |
| D2 | Product comparison connector | FP-10 |
| D3 | Trip itinerary artifact | FP-12 |
| D4 | Spaces runtime (isolated widget apps) | FP-13, FP-14, FP-15 |
| D5 | Voice STT/TTS (local or stub with swap path) | FP-17 |
| D6 | Vision upload path | FP-18 |
| D7 | Podcast audio artifact | FP-19 |
| D8 | Home Assistant connector (sandbox) | FP-20 |

### Phase D test gate

| Test | Type | Pass criteria |
| --- | --- | --- |
| `tests/integration/commerce-sandbox.test.ts` | integration | Purchase within limit succeeds; over-limit DENY |
| `tests/integration/product-compare.test.ts` | integration | Multi-merchant fixture → comparison artifact |
| `tests/e2e/spaces-expense.spec.ts` | e2e | FP-13 Space persists state across reload |
| `tests/e2e/spaces-business.spec.ts` | e2e | FP-14 dashboard reads authorized stub data |
| `tests/integration/coding-space.test.ts` | integration | FP-15 mini-app build + vitest smoke |
| `tests/integration/voice-roundtrip.test.ts` | integration | Audio in → text out → TTS bytes (or documented stub) |
| `tests/integration/vision-upload.test.ts` | integration | Image upload → description artifact |
| `tests/integration/podcast-artifact.test.ts` | integration | Valid audio file generated |
| `tests/integration/home-assistant-sandbox.test.ts` | integration | Authorized device command + state read (mock HA) |
| FP-10–15, FP-17–20 rows | matrix | **implemented** or **blocked** with reason |

---

## Phase E — Security, credentials, ops

| ID | Deliverable | FP |
| --- | --- | --- |
| E1 | Credential service (encrypted at rest; no model access) | FP-22 |
| E2 | OPA policies co-located with Sentinel | L6 |
| E3 | Audit log for external actions | PRD audit |
| E4 | Backup/restore job | FP-30 |
| E5 | OpenTelemetry + Prometheus metrics | L5 |
| E6 | ARM64 production compose + systemd units | L4 |
| E7 | Tailscale / WireGuard operator docs | PRD §26 |
| E8 | Optional dev auth (`kenhuang` session) | User |

### Phase E test gate

| Test | Type | Pass criteria |
| --- | --- | --- |
| `tests/security/credential-isolation.test.ts` | security | Agent path cannot read raw secrets |
| `tests/security/opa-policy.test.ts` | security | Rego bundle allows/deny sample actions |
| `tests/integration/audit-log.test.ts` | integration | Every Sentinel ALLOW logs audit row |
| `tests/integration/backup-restore.test.ts` | integration | FP-30: backup → wipe subset → restore → reconcile |
| `tests/integration/otel-metrics.test.ts` | integration | `/metrics` exposes task + policy counters |
| `infrastructure/docker` compose on ARM64 | manual/CI | `docker compose up` healthy on Spark |
| FP-22, FP-25, FP-30 rows | matrix | **implemented** |

---

## Phase F — Documentation & parity sign-off

| ID | Deliverable |
| --- | --- |
| F1 | `docs/THREAT_MODEL.md` (MAESTRO L1–L7) |
| F2 | `docs/functional-parity.md` — FP-01–FP-30 with evidence |
| F3 | Operator guide (Spark Inkling, ports, env) |
| F4 | DGX Spark deployment verification checklist |

### Phase F test gate

| Test | Type | Pass criteria |
| --- | --- | --- |
| `pnpm test` + `pnpm test:e2e` | full gate | All green on `main` |
| Parity audit | review | No **implemented** row without test path |
| `docs/THREAT_MODEL.md` | doc | Maps MAESTRO layers to repo paths |
| `docs/OPERATOR.md` | doc | Reproduces Ken’s Spark stack from cold start |
| Spark checklist F4 | manual | Signed run on DGX Spark (Inkling :8888) |

---

## Execution order

1. **Phase B** → merge when B test gate passes  
2. **Phase C** (overlap **E1–E3** with C if useful)  
3. **Phase E** (finish E4–E8)  
4. **Phase D**  
5. **Phase F** (continuous doc updates; final sign-off when D + E complete)

**Cursor goal:** Phases B–F registered; pick the next **active** phase and do not skip its test gate.