Status: Draft | In review | Approved
Owner: {{OWNER}}
Approved by / date: {{APPROVED_BY_DATE}}
Last updated: {{LAST_UPDATED}}

# Application Flow — {{PROJECT_NAME}}

## 1. Purpose

This document defines the **information architecture, user journeys, screen inventory, and UI states** (empty, loading, error). It is written in **Stage 2** after [PRD.md](PRD.md) is `Approved`, and must be marked `Approved` before writing [TRD.md](TRD.md).

## 2. Template

### 2.1 Information architecture
{{INFORMATION_ARCHITECTURE}}

### 2.2 Core user flows
1. **{{FLOW_1_NAME}}:** {{FLOW_1_STEPS}}
2. **{{FLOW_2_NAME}}:** {{FLOW_2_STEPS}}

### 2.3 Screen list

| Screen | Route / Entry | Primary action | Key data shown |
|---|---|---|---|
| {{SCREEN_1}} | {{ROUTE_1}} | {{ACTION_1}} | {{DATA_1}} |

### 2.4 State matrix (empty / loading / error)

| Screen | Empty state | Loading state | Error state |
|---|---|---|---|
| {{SCREEN_1}} | {{EMPTY_1}} | {{LOADING_1}} | {{ERROR_1}} |

## 3. How to fill it

- **2.1 Information architecture:** Sketch the top-level navigation structure (tabs, sidebar, routes) as a simple tree or list.
- **2.2 Core user flows:** Write step-by-step happy paths for every v1 scope item in `PRD.md`.
- **2.3 Screen list:** List every screen or view, how the user reaches it, and its main action.
- **2.4 State matrix:** Explicitly specify what the user sees when there is no data, while data is loading, and when an action fails.

## 4. Example - delete me

> **Example - delete me** (fictional app: **Waterlog**)
>
> - **Information architecture:** Single-level 2-tab layout: `Today` (home) and `History` (7-day view), plus a `Settings` modal/sheet.
> - **Core user flows:**
>   1. **Log water:** Open `Today` -> tap `+250 ml` preset -> progress ring increments immediately -> streak updates if daily goal is reached.
>   2. **Update daily goal:** Open `Settings` -> enter new ml target -> save -> `Today` ring recalculates percentage.
> - **Screen list:**
>   - `Today` (`/today`): Quick-add buttons (`+250 ml`, `+500 ml`, `+Custom`), daily progress ring, today's log entries with undo/delete.
>   - `History` (`/history`): 7-day bar summary, current streak count.
>   - `Settings` (`/settings`): Daily goal input, unit display (ml).
> - **State matrix (`Today`):**
>   - Empty: "No water logged yet today. Tap +250 ml to start."
>   - Loading: Skeleton ring and disabled preset buttons.
>   - Error: Inline banner "Could not save entry. Retry." with retry action.

## 5. Done when

- [ ] Every v1 scope item in `PRD.md` maps to a user flow and screen.
- [ ] All screens have defined empty, loading, and error states.
- [ ] Navigation structure is unambiguous.
- [ ] Header `Status` is set to `Approved` with approver name and date.
