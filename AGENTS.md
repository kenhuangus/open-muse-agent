# Open-Muse — agent instructions

## Mission

**Fully implement `prd.md`** (Muse functional parity FP-01–FP-30) and session requirements (Open-Muse UX, Spark Inkling, full tests). Track progress in **`docs/IMPLEMENTATION_PLAN.md`** and **`docs/functional-parity.md`**. A Cursor long-running goal is registered for this delivery.

Implement and maintain **Open-Muse**: persistent personal agent runtime (Pi SDK), Sentinel security boundary, PostgreSQL + pgvector memory, BullMQ workers, Next.js PWA. No cloud LLM fallback by default.

## Rules

- Primary spec: `prd.md` (originally Muse Local; product name is **Open-Muse**).
- Use `@open-muse/*` package scope and `OPEN_MUSE_*` env vars.
- Do not mark mocks or TODO-only UI as completed; update `docs/functional-parity.md` with test evidence.
- Agent runtime must not hold raw credentials or bypass Sentinel for externally consequential actions.
- Git commits: human author only (`kenhuangus`); no agent co-author trailers.
- Reuse existing Spark Inkling / Pi installs; do not redownload model weights without cause.

## Parallel implementation

Use **docs/CONTRACTS.md** as locked interfaces before dispatching sub-agents. Typical ownership:

| Agent | Paths |
| --- | --- |
| Scheduler | `services/scheduler/`, `services/api/src/routes/scheduler.ts` |
| Browser | `services/browser/` |
| Connectors / skills | `packages/connectors/`, `packages/skills/` |
| Web | `apps/web/` |
| Lead | integration in `services/api`, `packages/agent-runtime`, build fixes |

Lead merges sub-agent output, runs `pnpm build`, and fixes cross-package TypeScript / Redis import issues.

## Vertical slice first

UI → API → Pi runtime → Postgres → task worker → Sentinel → one external tool → artifact storage. Expand only after tests pass for that path.

## Phase delivery (default)

Work from **`docs/PHASE_GOALS.md`** (Phases B→F). **Ship each completed phase to GitHub `main` by default** — do not stop at local-only.

When **every** deliverable in a phase passes that phase’s test gate:

1. Run `pnpm build`, `pnpm db:migrate`, `pnpm test`, `pnpm test:e2e` (and `OPEN_MUSE_SPARK_TEST=1 pnpm test:spark` on Spark when chat/LLM changed).
2. Fix all failures before merge.
3. Update `docs/functional-parity.md` and `docs/STATUS.md`.
4. `feat/phase-<letter>-…` → commit (no agent trailers) → push → `gh pr create` → **`gh pr merge --merge --delete-branch`**.
5. Sync local `main` with `git pull origin main`.

In-progress work inside a phase may land as smaller PRs; treat the phase as **closed** only after the full gate passes and the phase merge is on `main`.

## Commands

```bash
pnpm install && pnpm build && pnpm test
pnpm db:migrate
pnpm test:e2e
pnpm dev
```