Status: Draft | In review | Approved
Owner: {{OWNER}}
Approved by / date: {{APPROVED_BY_DATE}}
Last updated: {{LAST_UPDATED}}

# Release Runbook — {{PROJECT_NAME}}

## 1. Purpose

This document defines the **release, deployment, smoke test, and rollback** procedure for **Stage 6**. It is completed after [TESTING-GUIDE.md](TESTING-GUIDE.md) is `Approved` and all tests pass.

## 2. Template

### 2.1 Pre-release checklist
- [ ] All tasks for the target milestone in [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md) are complete.
- [ ] All checks in [TESTING-GUIDE.md](TESTING-GUIDE.md) pass on the release branch.
- [ ] Target version `{{VERSION}}` decided per SemVer (`MAJOR.MINOR.PATCH`).

### 2.2 Version bump & changelog
1. Bump version in project manifest(s): `{{VERSION_BUMP_CMD}}`
2. Move entries from `## [Unreleased]` in [CHANGELOG.md](../CHANGELOG.md) into `## [{{VERSION}}] - {{RELEASE_DATE}}`.
3. Commit release prep: `chore(release): prepare v{{VERSION}}`

### 2.3 Tag & deploy
1. Create annotated tag: `git tag -a v{{VERSION}} -m "Release v{{VERSION}}"`
2. Push branch and tag: `git push origin main --follow-tags`
3. Deploy command / trigger: `{{DEPLOY_CMD}}`

### 2.4 Smoke test
- **Target URL / Endpoint:** `{{PROD_URL}}`
- **Checks:**
  - [ ] {{SMOKE_CHECK_1}}
  - [ ] {{SMOKE_CHECK_2}}

### 2.5 Rollback procedure
1. {{ROLLBACK_STEP_1}}
2. {{ROLLBACK_STEP_2}}
3. Verify previous version health at `{{PROD_URL}}`.

### 2.6 Post-release
- [ ] Record any release issues or surprises in [LESSONS.md](LESSONS.md).
- [ ] Record any architectural changes in [decisions/](decisions/README.md).

## 3. How to fill it

- **2.1–2.2:** Replace `{{VERSION_BUMP_CMD}}` with your stack's version command (or manual manifest edit) and ensure `CHANGELOG.md` follows Keep a Changelog.
- **2.3:** Fill in `{{DEPLOY_CMD}}` (CI workflow dispatch, CLI deploy, or store submission).
- **2.4:** Define 2–3 fast, non-destructive checks against production immediately after deploy.
- **2.5:** Write exact rollback steps *before* deploying so nobody improvises during an incident.

## 4. Example - delete me

> **Example - delete me** (fictional app: **Waterlog**)
>
> - **Target version:** `1.0.0`
> - **Version bump:** `npm version 1.0.0 --no-git-tag-version`
> - **Deploy:** `fly deploy` (or push tag `v1.0.0` to trigger release workflow)
> - **Smoke test (`https://waterlog.example.com`):**
>   - [ ] `GET /` returns HTTP 200.
>   - [ ] Log `+250 ml` and reload page; entry persists.
> - **Rollback:** Run `fly releases` to find the previous image, then `fly deploy --image <prev-image>`.

## 5. Done when

- [ ] Pre-release checklist is complete.
- [ ] `CHANGELOG.md` updated and `vX.Y.Z` tag pushed.
- [ ] Production deploy and smoke test pass.
- [ ] Post-release lessons/decisions recorded if applicable.
- [ ] Header `Status` is set to `Approved` with approver name and date.
