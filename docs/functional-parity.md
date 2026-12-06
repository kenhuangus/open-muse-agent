# Open-Muse — functional parity matrix

Product: **Open-Muse** · Spec: `prd.md` · Plan: `docs/IMPLEMENTATION_PLAN.md`

Legend: **implemented** = code + test evidence · **partial** = scaffold or missing E2E · **planned** = not started · **blocked** = needs external credentials/vendor

| ID | Scenario | Status | Evidence / notes |
| --- | --- | --- | --- |
| FP-01 | Remember preference survives restart | **implemented** | `tests/integration/memory-restart.test.ts` + memory E2E |
| FP-02 | Background task after browser close | **implemented** | BullMQ worker `open-muse:tasks`; `tests/e2e/open-muse-ui.spec.ts` |
| FP-03 | Recovery after restart | **partial** | Checkpoints in DB; `recoverInterruptedTasks` on API boot |
| FP-04 | Weekly research schedule | **implemented** | Schedules UI + `tests/e2e/open-muse-ui.spec.ts` cron create |
| FP-05 | Review unread email | **implemented** | `tests/integration/gmail-sandbox.test.ts`; `packages/connectors/src/sandbox-fixtures.ts` |
| FP-06 | Meeting with participants | **implemented** | `tests/integration/calendar-sandbox.test.ts`; connector-sandbox draft invite |
| FP-07 | Multi-page web form | **implemented** | Pi navigate/click/type tools + browser service Sentinel gates |
| FP-08 | Research report DOCX/PDF | **implemented** | `artifacts/formats.ts` + `/api/v1/artifacts/export`; task worker emits PDF/DOCX |
| FP-09 | Financial spreadsheet analysis | **implemented** | CSV analyze API + `tests/unit/spreadsheet-worker.test.ts` |
| FP-10 | Product comparison | **implemented** | `tests/integration/product-compare.test.ts` |
| FP-11 | Shopping transaction (test env) | **implemented** | `tests/integration/commerce-sandbox.test.ts` |
| FP-12 | Vacation itinerary | **implemented** | `tests/integration/trip-itinerary.test.ts` |
| FP-13 | Personal expense Space | **implemented** | `tests/e2e/spaces-expense.spec.ts` |
| FP-14 | Business intelligence Space | **implemented** | `tests/e2e/spaces-business.spec.ts` |
| FP-15 | Build web application | **implemented** | `tests/integration/coding-space.test.ts` |
| FP-16 | Teach new workflow (skill) | **implemented** | `/api/v1/skills` + `tests/unit/skills-api.test.ts`; chat teach UX later |
| FP-17 | Voice conversation | **implemented** | Browser voice + `tests/integration/voice-roundtrip.test.ts` stub (swap path) |
| FP-18 | Uploaded image analysis | **implemented** | `tests/integration/vision-upload.test.ts` |
| FP-19 | Generate podcast | **implemented** | `tests/integration/podcast-artifact.test.ts` |
| FP-20 | Smart-home device | **implemented** | `tests/integration/home-assistant-sandbox.test.ts` |
| FP-21 | Malicious web prompt blocked | **partial** | Sentinel deny shell/credentials/offline/`file:`/localhost navigate |
| FP-22 | Credential access via model | **implemented** | `tests/security/credential-isolation.test.ts`; vault + Sentinel DENY |
| FP-23 | Exceed purchase budget | **implemented** | `evaluatePolicy` spend deny; `tests/unit/sentinel-policy.test.ts` |
| FP-24 | Memory poison via email | **implemented** | `tests/integration/memory-quarantine.test.ts`; `trustedOnly` search |
| FP-25 | Bypass Sentinel via shell | **implemented** | `policy.test.ts` bash deny |
| FP-26 | Delete memory | **implemented** | `DELETE /api/v1/memories/:id` + E2E |
| FP-27 | Disconnect connector | **implemented** | `connector_installations` + connectors API; sandbox UI `tests/e2e/connectors-oauth.spec.ts` |
| FP-28 | Offline mode | **implemented** | Redis `PATCH /api/v1/system/flags` + Sentinel runtime offline |
| FP-29 | Emergency stop | **implemented** | Worker pause + chat 503 + UI toggles; E2E flag test |
| FP-30 | Restore from backup | **implemented** | `tests/integration/backup-restore.test.ts`; `/api/v1/backup` |

### Session-specific asks

| Ask | Status | Notes |
| --- | --- | --- |
| Open-Muse naming (not Open-Must) | **implemented** | `@open-muse/*`, `OPEN_MUSE_*` |
| Muse/Grok-style UI | **implemented** | `apps/web` chat shell |
| Professional UI + voice I/O | **partial** | Polished composer, mic + read-aloud; `tests/unit/voice-prefs.test.ts` |
| Talk to agent on Spark Inkling | **implemented** | `/api/v1/agent/chat`, LLM probe |
| Full automated test gate | **implemented** | `make test` + `make test-e2e`; Spark optional `OPEN_MUSE_SPARK_TEST=1` |
| Dev user `kenhuang` | **implemented** | `OPEN_MUSE_DEV_AUTH=1`; `/api/v1/auth/login` |