---
name: browser_automation
description: >-
  Navigate websites with supervised browser automation, including forms,
  downloads, and multi-step flows under Sentinel approval.
version: 0.1.0
permissions:
  - browser.control
  - network.outbound
  - sentinel.approval
tools:
  - browser_navigate
  - browser_click
  - browser_type
  - browser_screenshot
dependencies: []
---
# Browser automation

Apply when tasks require interacting with web UIs that lack stable APIs.

## Rules

- Prefer accessibility-tree selectors over brittle CSS when available.
- Request user handoff for login, MFA, and CAPTCHA; do not bypass controls.
- Never expose cookies, passwords, or session tokens to the reasoning model.
- Pause for Sentinel approval before consequential submissions or payments.

## Workflow

1. State the goal and expected end state.
2. Open an isolated browser profile for the target site.
3. Execute steps in small verifiable increments with screenshots on failure.
4. Report final URL, artifacts downloaded, and any blockers.