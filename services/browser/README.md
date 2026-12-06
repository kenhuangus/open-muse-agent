# Open-Muse Browser service

Playwright-based browser automation microservice for Open-Muse. Each session uses an isolated Chromium browser context; API responses expose only **screenshots** and **accessibility snapshot text** — never cookies, storage state, passwords, or session tokens.

## Requirements

- Node.js ≥ 22.19
- Chromium via Playwright (ARM64 and AMD64):

```bash
pnpm --filter @open-muse/browser exec playwright install chromium
```

On DGX Spark / ARM64 Linux, use the same command; Playwright ships arm64 Chromium builds when available for your platform.

## Environment

| Variable | Default | Description |
| --- | --- | --- |
| `BROWSER_SERVICE_PORT` | `8790` | HTTP listen port |
| `BROWSER_SERVICE_HOST` | `0.0.0.0` | Bind address |
| `SENTINEL_URL` | `http://localhost:8788` | Sentinel policy service (`POST /v1/evaluate`) |
| `BROWSER_SERVICE_URL` | (clients) | Base URL other services use, e.g. `http://localhost:8790` |

Mutating routes (`/v1/navigate`, `/v1/click`, `/v1/type`) build a `ToolActionRequest` and call Sentinel before touching the browser.

## Run

```bash
pnpm install
pnpm --filter @open-muse/browser run dev
```

Production:

```bash
pnpm --filter @open-muse/browser run build
pnpm --filter @open-muse/browser run start
```

## HTTP API

| Method | Path | Sentinel | Response highlights |
| --- | --- | --- | --- |
| GET | `/health` | no | Liveness + active session count |
| POST | `/v1/session` | no | `{ sessionId }` |
| POST | `/v1/navigate` | yes | `url`, `title`, `snapshot` |
| GET | `/v1/screenshot?sessionId=` | no | `imageBase64`, `mimeType` |
| POST | `/v1/click` | yes | `url`, `snapshot` |
| POST | `/v1/type` | yes | `url`, `snapshot` |

Navigate/click/type bodies include `agentId`, `userId`, optional `taskId` / `requestId`, plus action fields (`url`, `selector`, `text`).

## Tests

```bash
pnpm --filter @open-muse/browser run test
```

Vitest mocks Playwright; no browser binary is required for unit tests.

## Shutdown

`SIGINT` / `SIGTERM` close Fastify, all browser contexts, and the shared Chromium instance.