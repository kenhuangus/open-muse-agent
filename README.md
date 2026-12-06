# Open-Muse

Self-hosted personal agent platform built around the [Pi](https://github.com/earendil-works/pi) SDK and a local reasoning model (Inkling-2-Mini-Pi-Adapted on DGX Spark). Functional target: publicly documented Meta Muse workflows, with independent code and visual identity.

Monorepo layout: `apps/web`, `services/{api,sentinel,scheduler,browser}`, `packages/{shared,memory,agent-runtime,connectors,skills}`.

- **Full PRD backlog:** `docs/IMPLEMENTATION_PLAN.md`
- **Acceptance matrix (FP-01–FP-30):** `docs/functional-parity.md`
- **API contracts:** `docs/CONTRACTS.md`

## Quick start (development)

```bash
cp .env.example .env
make install    # or: pnpm install
make build
make up         # postgres, redis, opa (ARM64 compose under infrastructure/docker)
make migrate
make dev        # or: pnpm dev
```

Preflight (Node, pnpm, Docker, local LLM): `make detect-env` or `infrastructure/scripts/detect-env.ps1`.

Full test gate: `make test` (root unit/integration + package vitest suites).

- API: `http://localhost:8787`
- Web: `http://localhost:3001` (avoids port clashes with other dev servers on `:3000`)

Point `SPARK_LLM_BASE_URL` (or `LLM_BASE_URL`) at Inkling on DGX Spark (vLLM at `http://<spark-lan-ip>:8888/v1`, model **`inkling-pi`** — Inkling-2-Mini Pi-Adapted). Set `PI_AGENT_DIR` to your Pi agent dir so Open-Muse uses the same `models.json` as `pi`. Use **Chat** for sync messages or **Run in background** for full tasks.

Live Spark test (API + Sentinel running on Spark, `OPEN_MUSE_E2E` unset): `OPEN_MUSE_SPARK_TEST=1 pnpm test:spark`

**UI QA (local):** `pnpm test:ui-smoke` (web `:3001` + API `:8787`). Prefer `cd apps/web && pnpm build && pnpm start:prod` over `next dev` (stable `/api-backend` rewrites).

## Repository layout

See `prd.md` and `docs/architecture/ARCHITECTURE.md`. Monorepo packages live under `apps/`, `packages/`, and `services/`.

## License

Proprietary — DistributedApps.AI (owner-controlled deployment).