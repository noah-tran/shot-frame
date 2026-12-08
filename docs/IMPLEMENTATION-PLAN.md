Status: Draft | In review | Approved
Owner: {{OWNER}}
Approved by / date: {{APPROVED_BY_DATE}}
Last updated: {{LAST_UPDATED}}

# Implementation Plan — {{PROJECT_NAME}}

## 1. Purpose

This document breaks the approved architecture ([TRD.md](TRD.md)) into **milestones and single-session tasks** small enough for one agent to complete and verify in one session. It is written in **Stage 4** after `TRD.md` is `Approved`, and must be marked `Approved` before starting implementation.

## 2. Template

### Milestone 1: {{MILESTONE_1_NAME}}
**Goal:** {{MILESTONE_1_GOAL}}

#### Task 1.1: {{TASK_TITLE}}
- **Tier:** {{TIER}} <!-- Optional: filled by the Claude Code orchestrator using the tiers defined in the model routing section of AGENTS.md; leave blank otherwise. -->
- **Depends on:** {{DEPENDS_ON}}
- **Scope / files:** {{FILES_IN_SCOPE}}
- **Description:** {{TASK_DESCRIPTION}}
- **Acceptance criteria:**
  - [ ] {{CRITERION_1}}
  - [ ] {{CRITERION_2}}
- **Verification:** `{{VERIFICATION_CMD}}`

## 3. How to fill it

- **Milestones:** Group work into vertical slices (e.g. M1 Foundation, M2 Core Flow, M3 History & Polish).
- **Tasks:** Keep each task focused on one deliverable that fits in a single agent session (~1–3 files or one cohesive feature).
- **Tier (optional):** Filled by the Claude Code orchestrator using the tiers defined in the model routing section of [AGENTS.md](../AGENTS.md) (`orchestrator` / `deep-reasoner` / `fast-worker` / `user`); leave blank otherwise.
- **Acceptance criteria:** Write observable, testable checks—never vague phrases like "works properly".
- **Verification:** Name the exact test, lint, or build command to run before marking the task done.

## 4. Example - delete me

> **Example - delete me** (fictional app: **Waterlog**)
>
> ### Milestone 1: Foundation & Logging Flow
> **Goal:** Users can log water intake and see today's progress persisted.
>
> #### Task 1.1: Initialize database schema and migration
> - **Tier:** `fast-worker`
> - **Depends on:** None
> - **Scope / files:** `src/db/schema.ts`, `src/db/index.ts`
> - **Description:** Define `drink_logs` and `settings` tables per TRD section 2.3 and add initial migration.
> - **Acceptance criteria:**
>   - [ ] Migration runs cleanly on an empty database.
>   - [ ] `settings` defaults `daily_goal_ml` to `2000`.
> - **Verification:** `npm test -- db`
>
> #### Task 1.2: Implement `POST /api/logs` and `GET /api/summary`
> - **Tier:** `fast-worker`
> - **Depends on:** Task 1.1
> - **Scope / files:** `src/app/api/logs/route.ts`, `src/app/api/summary/route.ts`
> - **Description:** Validate `amountMl` (1–5000), insert log, and return 7-day totals.
> - **Acceptance criteria:**
>   - [ ] Valid payload returns `201` with created entry.
>   - [ ] Out-of-range `amountMl` returns `400`.
> - **Verification:** `npm test -- api`

## 5. Done when

- [ ] Every feature in `PRD.md` and `APP-FLOW.md` is covered by at least one task.
- [ ] Every task has clear scope, acceptance criteria, and a verification command.
- [ ] Dependencies between tasks are explicit and acyclic.
- [ ] Header `Status` is set to `Approved` with approver name and date.
