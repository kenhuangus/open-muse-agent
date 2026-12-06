# Scheduler HTTP API (addendum to `CONTRACTS.md`)

These routes extend the Open-Muse API surface. They are not listed in the locked core table until Lead merges them into `CONTRACTS.md`.

Base URL: same as `services/api` (`OPEN_MUSE_PUBLIC_URL`).

Owner scope: `OPEN_MUSE_DEFAULT_OWNER_ID` (default `owner`).

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/v1/schedules` | List schedules for the default owner |
| POST | `/api/v1/schedules` | Create a schedule |
| DELETE | `/api/v1/schedules/:id` | Delete schedule and remove BullMQ repeatable job |
| POST | `/api/v1/schedules/:id/run` | Fire immediately (202, creates task) |

## POST `/api/v1/schedules` body

```json
{
  "name": "Weekly research",
  "cron": "0 9 * * 1",
  "naturalSchedule": "every Monday at 9am",
  "enabled": true,
  "payload": {
    "title": "Research digest",
    "objective": "Summarize AI agent security news from the past week.",
    "priority": 0,
    "runInBackground": true
  }
}
```

- At least one of `cron` or `naturalSchedule` is required.
- Repeatable BullMQ jobs are registered only when `enabled` is true and `cron` is set.
- `naturalSchedule` is stored for future NL parsing; it does not trigger jobs without `cron`.

## Events on fire

Publishes on Redis channel `open-muse:events`:

- `scheduler.fired` — `{ scheduleId, scheduleName, taskId }`
- `task.created` — `{ taskId }`

When `payload.runInBackground` is not `false`, enqueues BullMQ logical queue `open-muse:tasks` (BullMQ `prefix: open-muse`, queue name `tasks`) with job name `execute`.

## Worker

Package `@open-muse/scheduler`:

- Queue `open-muse:scheduler` (`prefix: open-muse`, name `scheduler`), job `fire`, repeatable cron pattern from DB
- Standalone: `pnpm --filter @open-muse/scheduler dev`
- API process also starts the scheduler worker (same pattern as task worker)