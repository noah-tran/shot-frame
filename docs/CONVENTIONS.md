# Conventions — {{PROJECT_NAME}}

Project-wide naming, commit, versioning, and cross-platform standards.

## 1. Naming

| Target | Convention | Example |
|---|---|---|
| Repository & project slug | `kebab-case` | `{{project-slug}}` |
| Docs & generic files | `kebab-case` (or `UPPER-CASE.md` for top-level docs) | `user-profile.md`, `PRD.md` |
| UI components / classes | `PascalCase` | `ProgressRing` |
| Variables & functions | `camelCase` (or `snake_case` if stack idiomatic, documented in `TRD.md`) | `dailyGoalMl` |
| Environment variables | `UPPER_SNAKE_CASE` with project prefix | `{{ENV_PREFIX}}_DATABASE_URL` |
| Bundle ID / reverse domain | Reverse DNS lowercase | `{{BUNDLE_ID}}` (e.g. `com.example.waterlog`) |
| Git branches | `type/short-slug` | `feat/water-log-api`, `fix/streak-timezone` |

### Allowed branch types
`feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `perf`, `build`

## 2. Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```text
<type>[optional scope]: <short imperative description>
```

Allowed types:
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Formatting, whitespace, missing semicolons (no logic change)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `perf`: Performance improvement
- `test`: Adding or updating tests
- `build`: Build system or dependency changes
- `ci`: CI configuration and scripts
- `chore`: Maintenance tasks that do not modify app or test code

## 3. Versioning & Tags

- Follow [Semantic Versioning (SemVer)](https://semver.org/): `MAJOR.MINOR.PATCH` (`X.Y.Z`).
- Git release tags use a leading `v`: `vX.Y.Z` (e.g. `v1.0.0`).
- Update [CHANGELOG.md](../CHANGELOG.md) under `[Unreleased]` for every task; move entries into `[X.Y.Z] - YYYY-MM-DD` during release.

## 4. Line endings & cross-platform notes (Windows + macOS)

- **Line endings:** `.gitattributes` normalizes all text files to `LF` (`\n`), except PowerShell scripts (`*.ps1`) which use `CRLF` (`\r\n`).
- **EditorConfig:** `.editorconfig` enforces UTF-8, `LF` (CRLF for `.ps1`), final newline, and 2-space indentation.
- **Paths & scripts:**
  - Never hardcode OS-specific path separators (`\` or `/`) in application code.
  - Keep both `scripts/init.sh` (macOS/Linux) and `scripts/init.ps1` (Windows) equivalent.
  - On Windows, set `git config core.autocrlf false` so `.gitattributes` controls line endings predictably.
