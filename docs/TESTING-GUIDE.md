Status: Draft | In review | Approved
Owner: {{OWNER}}
Approved by / date: {{APPROVED_BY_DATE}}
Last updated: {{LAST_UPDATED}}

# Testing Guide — {{PROJECT_NAME}}

## 1. Purpose

This document defines the **verification strategy** (unit, integration, end-to-end, and manual checks) used during **Stage 5 (Build and test)**. It is finalized before or alongside implementation and must be `Approved` before moving to [RELEASE.md](RELEASE.md).

## 2. Template

### 2.1 Test pyramid and commands
| Layer | What it covers | Command |
|---|---|---|
| Unit | {{UNIT_SCOPE}} | `{{UNIT_CMD}}` |
| Integration | {{INTEGRATION_SCOPE}} | `{{INTEGRATION_CMD}}` |
| End-to-end (E2E) | {{E2E_SCOPE}} | `{{E2E_CMD}}` |

### 2.2 Test data and fixtures
{{TEST_DATA_GUIDANCE}}

### 2.3 Manual verification checklist
- [ ] {{MANUAL_CHECK_1}}
- [ ] {{MANUAL_CHECK_2}}
- [ ] Empty, loading, and error states verified for all screens in [APP-FLOW.md](APP-FLOW.md).

## 3. How to fill it

- **2.1 Test pyramid and commands:** Define what belongs in unit, integration, and E2E tests, and list the exact runnable commands.
- **2.2 Test data and fixtures:** Explain how tests isolate state (e.g. in-memory DB, temp directories, seeded fixtures) so runs are repeatable.
- **2.3 Manual verification checklist:** List flows that require human visual or interactive checks before release.

## 4. Example - delete me

> **Example - delete me** (fictional app: **Waterlog**)
>
> - **Test pyramid:**
>   - Unit: Input validation (`amountMl` bounds) and streak calculation (`npm test -- unit`).
>   - Integration: API routes against a temporary SQLite file (`npm test -- integration`).
>   - E2E: Open `Today`, tap `+250 ml`, reload page, assert progress persists (`npm run test:e2e`).
> - **Test data:** Each integration test creates a fresh temp SQLite DB and removes it on teardown.
> - **Manual checklist:**
>   - [ ] Verify progress ring animates smoothly on mobile viewport (375px width).
>   - [ ] Verify offline/API failure shows the inline retry banner.

## 5. Done when

- [ ] Unit, integration, and E2E commands are documented and runnable.
- [ ] All automated tests pass on the release candidate branch.
- [ ] Manual verification checklist is completed and signed off.
- [ ] Header `Status` is set to `Approved` with approver name and date.
