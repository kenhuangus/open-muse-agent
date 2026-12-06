# LOCKED contracts — Open-Muse

Wave 2 agents must not change these without Lead approval.

## Package scope

- `@open-muse/shared` — types only
- Env prefix: `OPEN_MUSE_*` (plus `DATABASE_URL`, `REDIS_URL`, `LLM_*`, `SENTINEL_URL`)

## HTTP API (implemented in `services/api`)

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Liveness |
| GET | `/api/v1/system/status` | emergencyStop, offlineMode, `llm` health |
| GET | `/api/v1/agent/llm` | Spark/Inkling `/v1/models` probe |
| POST | `/api/v1/agent/chat` | Sync Pi chat (`{ message }` → `{ reply, modelId }`) |
| GET/POST | `/api/v1/tasks` | List/create tasks |
| GET | `/api/v1/tasks/:id` | Task detail |
| POST | `/api/v1/tasks/:id/cancel` | Cancel |
| POST | `/api/v1/memories` | Create memory |
| GET | `/api/v1/memories/search?q=` | Search |
| DELETE | `/api/v1/memories/:id` | Delete |
| GET/POST | `/api/v1/schedules` | Cron / scheduled tasks |
| DELETE | `/api/v1/schedules/:id` | Remove schedule |
| POST | `/api/v1/schedules/:id/run` | Run now |
| GET | `/api/v1/approvals` | Pending Sentinel approvals |
| POST | `/api/v1/approvals/:id/approve` | Approve action |
| POST | `/api/v1/approvals/:id/deny` | Deny action |
| WS | `/ws/events` | Redis pub/sub events |

## Sentinel (`services/sentinel`)

| Method | Path |
| --- | --- |
| POST | `/v1/evaluate` | Body: `ToolActionRequest` → `ToolActionResponse` |

## Events (`OpenMuseEventType`)

`task.*`, `approval.required`, `memory.updated`, `artifact.created`, `scheduler.fired`, `system.emergency_stop`

## File ownership (Wave 2)

- **Agent Scheduler**: `services/scheduler/**`, `services/api/src/routes/scheduler.ts` (new), extend `services/api/src/index.ts` only via registering routes from scheduler module
- **Agent Browser**: `services/browser/**` only
- **Agent Connectors**: `packages/connectors/**`, `packages/skills/**` only
- **Agent Web**: `apps/web/**` only (no backend changes)