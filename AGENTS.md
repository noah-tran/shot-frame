# AGENTS.md

Single source of truth for all coding agents (Claude, Codex, Antigravity, Grok).

## Shared rules (all agents)

1. **Read before acting.** Read the project docs in the order given in [docs/00-START-HERE.md](docs/00-START-HERE.md) before starting any work.
2. **Ask, then record.** When something is unknown, ask the owner; once answered, write the answer into the relevant doc.
3. **Respect the gates.** Never start a lifecycle stage whose prerequisite doc is not marked `Approved`.
4. **Protect approved docs.** Never edit a doc marked `Approved` without asking the owner first.
5. **Isolate work.** One agent = one git worktree + one branch. Never work on `main` directly.
6. **Finish at branch push.** End every task at commit + push of the working branch. Never open a Pull Request.
7. **Keep logs current.** After each task, update [CHANGELOG.md](CHANGELOG.md) under `[Unreleased]`, and update [docs/decisions/](docs/decisions/README.md) or [docs/LESSONS.md](docs/LESSONS.md) when relevant.
8. **Follow conventions.** Adhere to [docs/CONVENTIONS.md](docs/CONVENTIONS.md) for naming, commits, versioning, and cross-platform line endings.

## Project facts

- **Project name:** Shot Frame
- **Project slug:** shot-frame
- **Stack:** TypeScript, Obsidian API (`minAppVersion: 1.6.0`, `isDesktopOnly: false`), HTML5 Canvas 2D (zero runtime dependencies), esbuild, Vitest, ESLint + `eslint-plugin-obsidianmd`
- **Install command:** `npm.cmd install` (use `npm.cmd` on Windows PowerShell)
- **Dev command:** `npm.cmd run dev`
- **Test command:** `npm.cmd run test`
- **Typecheck command:** `npm.cmd run typecheck`
- **Lint command:** `npm.cmd run lint`
- **Build command:** `npm.cmd run build`

## Obsidian plugin constraints

- Zero network calls in MVP.
- Zero `innerHTML` usage; use Obsidian DOM helpers (`createDiv`, `createEl`, `setText`, `Setting`).
- Use Vault API (`readBinary`, `createFolder`, `createBinary`, `normalizePath`) rather than raw adapter calls where possible.
- Sentence case in all UI text, commands, settings, and notices.
- Zero default hotkeys.
- Theme via Obsidian CSS variables.

<!-- model-routing:start -->
## Model routing (Claude Code only)

> Applies only to Claude Code sessions in this repo. Codex, Antigravity/Gemini and other agents: ignore this section and follow the rest of this file.
> To turn routing off for this project, delete this section (between the `model-routing` markers) and the `.claude/agents/` files listed below.

The main Claude Code session is the **orchestrator**, whichever model it runs on (Fable or Opus). It plans, delegates and synthesizes. It does not do execution work itself except trivial one-file edits that take less effort than writing a brief.

### Who does what

| Work | Goes to | Model |
|---|---|---|
| Plan, split work, decide, synthesize, talk to the user | orchestrator (main session) | session model |
| Architecture, trade-offs, risky migrations, security calls, plan review | `deep-reasoner` | Opus, max effort |
| Implementation, tests, refactors, docs, mechanical changes | `fast-worker` | Sonnet, high effort |
| Acceptance check after execution; commit + push on order | `gatekeeper` | Opus, max effort |

Agent definitions live in `.claude/agents/` in this repo.

### Rules

1. **Never let a subagent inherit the session model.** Every spawn names an agent type (`deep-reasoner`, `fast-worker`, `gatekeeper`, or a built-in such as `Explore`) or an explicit model. This keeps the expensive session model for orchestration only.
2. **Brief before delegating.** Each dispatch states the goal, the plan step it belongs to, the files in scope, and how to verify.
3. **Read the plan with tiers.** Before executing the IMPLEMENTATION PLAN (or any multi-step plan), tag each step `orchestrator` / `deep-reasoner` / `fast-worker` / `user`. Steps too vague for `fast-worker` go to `deep-reasoner` first. Report the tagging to the user in a short table before starting.
4. **Gate every delivery.** After `fast-worker` returns `RESULT: DONE`, send the work to `gatekeeper` for review.
   - `VERDICT: FAIL` → re-dispatch the findings to `fast-worker`, then re-gate. Stop after 3 rounds and escalate to the user.
   - `VERDICT: BLOCKED` → resolve the precondition or ask the user.
   - `VERDICT: PASS` → decide, then send `gatekeeper` an explicit order: `commit` or `commit+push branch`.
5. **Work ends at commit + push of the working branch.** No agent opens pull requests or merges. The user handles PRs.
6. **High-stakes decisions run two tracks** when the Codex plugin (`/codex:*`) is available: `deep-reasoner` and Codex each answer independently and blind to each other; the orchestrator compares and synthesizes. Without the plugin, a `deep-reasoner` answer with confidence `LOW` goes to the user before acting.
7. **Report routing in one line** at the end of each task, e.g. `Routing: 1× deep-reasoner, 4× fast-worker, 2× gatekeeper`.
<!-- model-routing:end -->
