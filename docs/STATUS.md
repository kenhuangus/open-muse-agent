# Open-Muse — live status (Phases B→F)

**Goal:** `docs/PHASE_GOALS.md` · **Update cadence:** every ~5 minutes while active work runs  
**Last updated:** 2026-12-06 10:13 AM ET (tick 1)

## Snapshot

| Area | State |
| --- | --- |
| **Phase A** | ✅ Merged (PR #1) |
| **UX + voice** | ✅ Merged (PR #2) |
| **Phase B (active)** | 🔄 **B1 in progress** — Pi `openmuse_browser_navigate` wired; API `OPEN_MUSE_BROWSER_URL`; Sentinel blocks `file:` / `javascript:` |
| Phase C–F | ⏳ Queued |

## Phase B checklist

| ID | Status | Notes |
| --- | --- | --- |
| B1 | 🔄 In progress | `browser-tool.ts` + API `browserServiceUrl`; needs commit + browser service on `:8790` for live test |
| B2 | ⏳ Pending | Screenshot in Security tab |
| B3 | ⏳ Pending | DOCX + PDF artifacts |
| B4 | ⏳ Pending | Spreadsheet worker |
| B5 | 🔄 Partial | Policy deny tests; live browser gate skipped if `:8790` down |

## Tests (last run)

| Suite | Result |
| --- | --- |
| `pnpm test:unit` | ✅ 20/20 (incl. B5 `file:` deny) |
| `pnpm test:integration` | ✅ 3 pass / 4 skip (`browser-tool` policy always runs) |
| `pnpm test:e2e` | ✅ 10/10 (last on `main`) |
| Phase B gate | 🔄 B2–B4 not started |

## Ship policy (2026-12-06)

Each **completed phase**: full test gate → bugfix → **PR merge to `main` by default** (`AGENTS.md`, `PHASE_GOALS.md`).

## Next actions

1. Finish Phase B gate (B1–B5), then **one phase merge** to `main`
2. B1: merge incremental PR after tests (browser tool wired)
3. B2: screenshot in Security tab

## 5-minute status loop

In Cursor chat, run:

```text
/loop 5m Read docs/STATUS.md, continue Phase B per docs/PHASE_GOALS.md, update STATUS.md with progress, implement next B item if possible, run pnpm test:unit
```

That keeps this file and the goal moving without manual pings.