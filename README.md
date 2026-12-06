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

Point `SPARK_LLM_BASE_URL` (or `LLM_BASE_URL`) at Inkling on DGX Spark (`http://<spark-host>:8080/v1`, model alias `inkling-2-mini-pi`). Use **Agent → Talk to the agent** for sync chat, or **Run in background** for full tasks. Pi reads `~/.pi/agent/models.json` when `PI_AGENT_DIR` is set.

Live Spark test (API + Sentinel running on Spark, `OPEN_MUSE_E2E` unset): `OPEN_MUSE_SPARK_TEST=1 pnpm test:spark`

## Repository layout

See `prd.md` and `docs/architecture/ARCHITECTURE.md`. Monorepo packages live under `apps/`, `packages/`, and `services/`.

## License

Proprietary — DistributedApps.AI (owner-controlled deployment).