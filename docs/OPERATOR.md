# Open-Muse operator guide (DGX Spark / cold start)

Reproduce Ken’s stack from a clean machine: Postgres + Redis, Sentinel, API (Pi + Inkling), Next.js web.

## Ports

| Service | Default port | Env |
| --- | --- | --- |
| Web (Next) | 3000 (dev often 3001) | `pnpm --filter @open-muse/web dev` |
| API | 8787 | `OPEN_MUSE_API_PORT` |
| Sentinel | 8788 | `SENTINEL_PORT` |
| Postgres (compose) | 5433 → 5432 | `DATABASE_URL` |
| Redis | 6379 | `REDIS_URL` |
| Inkling (Spark) | 8080 or 8888 | `LLM_BASE_URL` / `SPARK_LLM_BASE_URL` |
| OPA (optional) | 8181 | compose `opa` service |

## Prerequisites

- Node ≥ 22.19, pnpm 11
- Docker (Postgres + Redis)
- On Spark: Inkling OpenAI-compatible endpoint reachable from the API host

## Cold start (Windows laptop → Spark LLM)

```bash
# 1) Infra
docker compose -f infrastructure/docker/docker-compose.yml up -d postgres redis

# 2) Install & migrate
pnpm install
pnpm build
set DATABASE_URL=postgresql://openmuse:openmuse@127.0.0.1:5433/open_muse_agent
pnpm db:migrate

# 3) Point at Spark Inkling (example)
set LLM_BASE_URL=http://100.x.x.x:8080/v1
set SPARK_LLM_BASE_URL=%LLM_BASE_URL%
set LLM_API_KEY=dummy
set LLM_MODEL_ID=inkling-2-mini-pi
set SENTINEL_URL=http://127.0.0.1:8788
set REDIS_URL=redis://127.0.0.1:6379

# 4) Processes
pnpm --filter @open-muse/sentinel start
pnpm --filter @open-muse/api start
pnpm --filter @open-muse/web dev
```

Health checks:

```bash
curl http://127.0.0.1:8788/health
curl http://127.0.0.1:8787/health
curl http://127.0.0.1:8787/api/v1/system/status
curl http://127.0.0.1:8787/metrics
```

## Docker full stack (ARM64 Spark)

```bash
docker compose -f infrastructure/docker/docker-compose.yml \
  -f infrastructure/docker/docker-compose.arm64.yml up -d --build
```

Systemd unit templates: `infrastructure/systemd/open-muse-api.service`, `open-muse-sentinel.service`.

## Important env

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres |
| `REDIS_URL` | BullMQ + flags |
| `SENTINEL_URL` | Policy evaluate |
| `LLM_BASE_URL` / `SPARK_LLM_BASE_URL` | Inkling |
| `OPEN_MUSE_CREDENTIAL_MASTER_KEY` | Credential vault |
| `OPEN_MUSE_SPEND_LIMIT_CENTS` | Commerce ceiling (default 50000) |
| `OPEN_MUSE_DEV_AUTH` / `OPEN_MUSE_DEV_USER` / `OPEN_MUSE_DEV_PASSWORD` | Optional `kenhuang` session |
| `OPEN_MUSE_E2E=1` | E2E stub chat + e2e flag prefix |
| `OPEN_MUSE_BACKUP_PATH` | Backup JSON root |

## Tests

```bash
pnpm test
pnpm test:e2e
# Live Spark LLM path:
set OPEN_MUSE_SPARK_TEST=1
pnpm test:spark
```

## Remote access

See `docs/REMOTE_ACCESS.md` (Tailscale / WireGuard). Do not expose API/UI on the WAN NIC.

## Backup / restore

```bash
curl -X POST http://127.0.0.1:8787/api/v1/backup
curl -X POST http://127.0.0.1:8787/api/v1/backup/restore
```

## Spark verification

Follow `docs/SPARK_CHECKLIST.md` (Phase F4) and record the signed run when Inkling is live on the DGX.
