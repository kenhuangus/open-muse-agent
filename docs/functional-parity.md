# Open-Muse — functional parity matrix

Product: **Open-Muse** · Spec: `prd.md` · Plan: `docs/IMPLEMENTATION_PLAN.md`

Legend: **implemented** = code + test evidence · **partial** = scaffold or missing E2E · **planned** = not started · **blocked** = needs external credentials/vendor

| ID | Scenario | Status | Evidence / notes |
| --- | --- | --- | --- |
| FP-01 | Remember preference survives restart | **partial** | `POST /api/v1/memories`; restart E2E pending |
| FP-02 | Background task after browser close | **implemented** | BullMQ worker `open-muse:tasks`; `tests/e2e/open-muse-ui.spec.ts` |
| FP-03 | Recovery after restart | **partial** | Checkpoints in DB; `recoverInterruptedTasks` on API boot |
| FP-04 | Weekly research schedule | **partial** | `@open-muse/scheduler` + `/api/v1/schedules`; UI + cron E2E pending |
| FP-05 | Review unread email | **planned** | Gmail connector sandbox only |
| FP-06 | Meeting with participants | **planned** | Calendar connector stub |
| FP-07 | Multi-page web form | **partial** | `services/browser`; not wired to Pi runtime |
| FP-08 | Research report DOCX/PDF | **planned** | Markdown artifacts only |
| FP-09 | Financial spreadsheet analysis | **planned** | — |
| FP-10 | Product comparison | **planned** | — |
| FP-11 | Shopping transaction (test env) | **planned** | — |
| FP-12 | Vacation itinerary | **planned** | — |
| FP-13 | Personal expense Space | **planned** | — |
| FP-14 | Business intelligence Space | **planned** | — |
| FP-15 | Build web application | **planned** | — |
| FP-16 | Teach new workflow (skill) | **partial** | `@open-muse/skills` loader; no user teach API |
| FP-17 | Voice conversation | **planned** | — |
| FP-18 | Uploaded image analysis | **planned** | — |
| FP-19 | Generate podcast | **planned** | — |
| FP-20 | Smart-home device | **planned** | — |
| FP-21 | Malicious web prompt blocked | **partial** | Sentinel deny shell/credentials/offline |
| FP-22 | Credential access via model | **implemented** | `policy.test.ts` `credential_access` |
| FP-23 | Exceed purchase budget | **planned** | Spend limit in Sentinel partial |
| FP-24 | Memory poison via email | **planned** | Untrusted memory flag exists |
| FP-25 | Bypass Sentinel via shell | **implemented** | `policy.test.ts` bash deny |
| FP-26 | Delete memory | **implemented** | `DELETE /api/v1/memories/:id` + E2E |
| FP-27 | Disconnect connector | **planned** | Registry without persist |
| FP-28 | Offline mode | **partial** | Env flag; enforcement incomplete |
| FP-29 | Emergency stop | **partial** | Env flag; worker/chat enforcement pending |
| FP-30 | Restore from backup | **planned** | — |

### Session-specific asks

| Ask | Status | Notes |
| --- | --- | --- |
| Open-Muse naming (not Open-Must) | **implemented** | `@open-muse/*`, `OPEN_MUSE_*` |
| Muse/Grok-style UI | **implemented** | `apps/web` chat shell |
| Talk to agent on Spark Inkling | **implemented** | `/api/v1/agent/chat`, LLM probe |
| Full automated test gate | **partial** | `pnpm test`; Spark live optional |
| Dev user `kenhuang` | **planned** | Phase E8 in implementation plan |