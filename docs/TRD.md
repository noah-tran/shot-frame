Status: Draft | In review | Approved
Owner: {{OWNER}}
Approved by / date: {{APPROVED_BY_DATE}}
Last updated: {{LAST_UPDATED}}

# Technical Requirements Document (TRD) — {{PROJECT_NAME}}

## 1. Purpose

This document defines **how** the product will be built: stack selection, system architecture, data model, APIs, security, and environments. It is written in **Stage 3** after [APP-FLOW.md](APP-FLOW.md) is `Approved`, and must be marked `Approved` before writing [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md).

## 2. Template

### 2.1 Stack choice
- **Frontend / Client:** {{FRONTEND_STACK}}
- **Backend / API:** {{BACKEND_STACK}}
- **Database / Storage:** {{DATABASE_STACK}}
- **Hosting / Deployment:** {{HOSTING_STACK}}
- **Rationale:** {{STACK_RATIONALE}}

### 2.2 Architecture overview
{{ARCHITECTURE_OVERVIEW}}

### 2.3 Data model
{{DATA_MODEL}}

### 2.4 APIs and contracts
{{API_CONTRACTS}}

### 2.5 Security and privacy
- **AuthN / AuthZ:** {{AUTH_APPROACH}}
- **Secrets & env vars:** {{SECRETS_APPROACH}}
- **Data protection:** {{DATA_PROTECTION}}

### 2.6 Environments
| Environment | Purpose | URL / Target | Env vars prefix |
|---|---|---|---|
| Local | {{LOCAL_PURPOSE}} | {{LOCAL_TARGET}} | `{{ENV_PREFIX}}` |
| Staging | {{STAGING_PURPOSE}} | {{STAGING_TARGET}} | `{{ENV_PREFIX}}` |
| Production | {{PROD_PURPOSE}} | {{PROD_TARGET}} | `{{ENV_PREFIX}}` |

## 3. How to fill it

- **2.1 Stack choice:** Choose the simplest stack that fits the v1 requirements and team skills. Record key trade-offs in `docs/decisions/` if needed.
- **2.2 Architecture overview:** Describe components, boundaries, and data flow (a short diagram or bullet list is enough).
- **2.3 Data model:** List entities, fields, types, and relationships.
- **2.4 APIs and contracts:** Document endpoints, payloads, or local storage/IPC interfaces.
- **2.5 Security and privacy:** Specify authentication, authorization, input validation, and secret management.
- **2.6 Environments:** Define local, staging, and production targets and update `Project facts` in [AGENTS.md](../AGENTS.md) once approved.

## 4. Example - delete me

> **Example - delete me** (fictional app: **Waterlog**)
>
> - **Stack choice:** Next.js (TypeScript) + SQLite via Drizzle ORM, deployed on a single Fly.io instance. Chosen for fast local iteration and zero external DB ops for v1.
> - **Architecture overview:** Monolithic web app; server actions handle drink logging and goal updates; SQLite persists entries on a mounted volume.
> - **Data model:**
>   - `drink_logs`: `id` (text PK), `amount_ml` (integer), `logged_at` (ISO timestamp).
>   - `settings`: `id` (integer PK), `daily_goal_ml` (integer, default 2000).
> - **APIs:** `POST /api/logs` (`{ amountMl }`), `DELETE /api/logs/:id`, `GET /api/summary?days=7`, `PUT /api/settings` (`{ dailyGoalMl }`).
> - **Security:** Single-user v1 behind basic session cookie; all inputs validated with Zod (`amountMl` between 1 and 5000).
> - **Environments:** Local (`http://localhost:3000`, `WATERLOG_*`), Production (`https://waterlog.example.com`, `WATERLOG_*`).

## 5. Done when

- [ ] Stack is chosen and justified.
- [ ] Data model and APIs cover every screen and flow in `APP-FLOW.md`.
- [ ] Security, validation, and environment requirements are defined.
- [ ] `Project facts` in `AGENTS.md` is updated with real install/dev/test/build commands.
- [ ] Header `Status` is set to `Approved` with approver name and date.
