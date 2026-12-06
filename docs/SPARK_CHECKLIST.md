# DGX Spark deployment verification checklist (F4)

Run on the Spark (or laptop API → Spark Inkling). Check each box and sign when complete.

## Preflight

- [ ] Docker Postgres + Redis healthy (`5433` / `6379` or compose network)
- [ ] `pnpm build` and `pnpm db:migrate` succeed
- [ ] Inkling OpenAI-compatible API listening (document URL/port, e.g. `:8080` or `:8888`)
- [ ] `LLM_BASE_URL` / `SPARK_LLM_BASE_URL` and `LLM_MODEL_ID` set
- [ ] Sentinel `:8788/health` → ok
- [ ] API `:8787/health` and `/api/v1/system/status` show LLM reachable when intended

## Functional smoke

- [ ] Web UI loads; Chat send returns a non-stub model reply (without `OPEN_MUSE_E2E`)
- [ ] Memory save + search survives API restart
- [ ] Background task completes via BullMQ
- [ ] Security tab / Sentinel health visible
- [ ] `/metrics` returns Prometheus text
- [ ] `POST /api/v1/backup` then restore smoke (non-destructive owner or test owner)

## Security smoke

- [ ] Emergency stop blocks chat
- [ ] Offline mode denies network tools via Sentinel
- [ ] Credential reveal without `OPEN_MUSE_CREDENTIAL_ADMIN=1` → 403
- [ ] Tailscale/WireGuard only remote path (`docs/REMOTE_ACCESS.md`)

## Automated gate (from operator machine)

- [ ] `pnpm test` green
- [ ] `pnpm test:e2e` green
- [ ] Optional: `OPEN_MUSE_SPARK_TEST=1 pnpm test:spark` green

## Sign-off

| Field | Value |
| --- | --- |
| Date (UTC) | |
| Operator | |
| Spark host / MagicDNS | |
| Inkling base URL | |
| Open-Muse git SHA | |
| Result | PASS / FAIL |
| Notes | |

Signature: ______________________________
