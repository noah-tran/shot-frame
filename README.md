# Shot Frame

> Local-first screenshot, vault-image, code-block, and quote-card beautifier for Obsidian (Desktop & Mobile, MIT).
>
> **Start here:** Read [BRIEF.md](BRIEF.md) for the full product brief and next steps, then follow [docs/00-START-HERE.md](docs/00-START-HERE.md).

> Built from `prj-template` — a stack-agnostic, gate-driven project template from naming to release, with an optional model routing kit for Claude Code.

## Getting started

1. **Create your repository** from this template (or clone it).
2. **Run the init script** to set your project name and slug, replace `Shot Frame` / `shot-frame` placeholders, and reset `CHANGELOG.md`:
   - macOS / Linux: `./scripts/init.sh`
   - Windows (PowerShell): `.\scripts\init.ps1`
3. **Open [docs/00-START-HERE.md](docs/00-START-HERE.md)** to follow the gated lifecycle from PRD to release.
4. **Agents:** See [AGENTS.md](AGENTS.md) (referenced by [CLAUDE.md](CLAUDE.md) and [GEMINI.md](GEMINI.md)).

## Folder map

```text
.
├── AGENTS.md                   # Single source of truth for all coding agents
├── CLAUDE.md                   # Pointer to AGENTS.md for Claude Code
├── GEMINI.md                   # Pointer to AGENTS.md for Gemini / Antigravity
├── README.md                   # Project overview and folder map
├── CHANGELOG.md                # Release history (Keep a Changelog format)
├── .claude/
│   └── agents/                 # Optional Claude Code model routing agents
│       ├── deep-reasoner.md
│       ├── fast-worker.md
│       └── gatekeeper.md
├── docs/
│   ├── 00-START-HERE.md        # Lifecycle table, reading order, and routing opt-out
│   ├── PRD.md                  # Stage 1: Problem, users, v1 scope, non-goals, metrics
│   ├── APP-FLOW.md             # Stage 2: IA, user flows, screens, empty/loading/error states
│   ├── TRD.md                  # Stage 3: Stack choice, architecture, data, APIs, security
│   ├── IMPLEMENTATION-PLAN.md  # Stage 4: Milestones and single-session tasks
│   ├── TESTING-GUIDE.md        # Stage 5: Test strategy and manual checklist
│   ├── CONVENTIONS.md          # Naming, commits, SemVer, cross-platform rules
│   ├── RELEASE.md              # Stage 6: Release, deploy, smoke test, rollback
│   ├── LESSONS.md              # Stage 7: Try-and-fail log
│   └── decisions/              # Stage 7: Architecture Decision Records (ADRs)
│       ├── README.md
│       └── 0000-template.md
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug.md
│   │   ├── feature.md
│   │   └── task.md
│   └── workflows/
│       └── ci.yml              # Docs lint/link check + commented stack job placeholders
├── scripts/
│   ├── init.sh                 # macOS/Linux project initializer
│   └── init.ps1                # Windows PowerShell project initializer
├── .editorconfig
├── .gitattributes
└── .gitignore
```
