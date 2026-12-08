# Start Here — {{PROJECT_NAME}}

Welcome to `{{project-slug}}`. This guide explains how to take this project from initial idea to release using a gated, doc-first workflow.

## How to use this template

1. Run `./scripts/init.sh` (macOS/Linux) or `.\scripts\init.ps1` (Windows PowerShell) to set your project name and slug.
2. Work through each lifecycle stage in order.
3. Do **not** start a stage until its prerequisite document has `Status: Approved` signed off by the project owner.
4. Keep [AGENTS.md](../AGENTS.md) as the single source of truth for agent rules and project commands.

## Project lifecycle

| Stage | Activity | Document | Gate to advance |
|---|---|---|---|
| 0. Init | Choose names (repo, package, bundle ID, domain, env vars) and run init script | [CONVENTIONS.md](CONVENTIONS.md) | Repo initialized and named |
| 1. PRD | Define problem, users, v1 scope, non-goals, success metrics | [PRD.md](PRD.md) | `PRD.md` marked `Approved` |
| 2. App Flow | Design information architecture, user flows, screen list, empty/loading/error states | [APP-FLOW.md](APP-FLOW.md) | `APP-FLOW.md` marked `Approved` |
| 3. TRD | Decide stack, architecture, data model, APIs, security, environments | [TRD.md](TRD.md) | `TRD.md` marked `Approved` + `AGENTS.md` Project facts filled |
| 4. Implementation Plan | Break milestones into single-session tasks with acceptance criteria | [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md) | `IMPLEMENTATION-PLAN.md` marked `Approved` |
| 5. Build & Test | Implement tasks and verify per test strategy and manual checklist | [TESTING-GUIDE.md](TESTING-GUIDE.md) | `TESTING-GUIDE.md` marked `Approved` + all checks pass |
| 6. Release | SemVer bump, changelog, tag, deploy, smoke test, rollback readiness | [RELEASE.md](RELEASE.md) | `RELEASE.md` marked `Approved` + smoke test passes |
| 7. Post-release | Record lessons learned and architecture decisions | [LESSONS.md](LESSONS.md) & [decisions/](decisions/README.md) | Entries recorded for notable findings/decisions |

## Reading order

### For humans
1. `docs/00-START-HERE.md` (this file)
2. `docs/CONVENTIONS.md`
3. The current stage's document (`PRD.md` → `APP-FLOW.md` → `TRD.md` → `IMPLEMENTATION-PLAN.md` → `TESTING-GUIDE.md` → `RELEASE.md`)
4. `docs/decisions/` and `docs/LESSONS.md` for historical context

### For coding agents
1. [AGENTS.md](../AGENTS.md) (rules, project facts, and tool-specific sections)
2. `docs/00-START-HERE.md` (this file — check which stage is active)
3. `docs/CONVENTIONS.md`
4. All `Approved` stage docs up to the current stage (`PRD.md` → `APP-FLOW.md` → `TRD.md` → `IMPLEMENTATION-PLAN.md` → `TESTING-GUIDE.md` → `RELEASE.md`)
5. `docs/decisions/` and `docs/LESSONS.md`

## Optional: model routing (Claude Code only)

This template includes an optional Claude Code model routing kit that delegates planning, architecture judgment, execution, and acceptance gating across specialized subagents to control cost and quality. See the [Model routing (Claude Code only)](../AGENTS.md#model-routing-claude-code-only) section in `AGENTS.md`.

To remove it from your project, delete the text between `<!-- model-routing:start -->` and `<!-- model-routing:end -->` in [AGENTS.md](../AGENTS.md) and delete the three files in `.claude/agents/` (`deep-reasoner.md`, `fast-worker.md`, `gatekeeper.md`).
