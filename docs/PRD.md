Status: Draft | In review | Approved
Owner: {{OWNER}}
Approved by / date: {{APPROVED_BY_DATE}}
Last updated: {{LAST_UPDATED}}

# Product Requirements Document (PRD) — {{PROJECT_NAME}}

## 1. Purpose

This document defines **what** we are building and **why**. It is written in **Stage 1** after repo initialization and must be marked `Approved` before designing flows in [APP-FLOW.md](APP-FLOW.md).

## 2. Template

### 2.1 Problem statement
{{PROBLEM_STATEMENT}}

### 2.2 Target users
- **Primary:** {{PRIMARY_USER}}
- **Secondary:** {{SECONDARY_USER}}

### 2.3 v1 scope (must-haves)
- {{SCOPE_ITEM_1}}
- {{SCOPE_ITEM_2}}

### 2.4 Non-goals (explicitly out of scope for v1)
- {{NON_GOAL_1}}
- {{NON_GOAL_2}}

### 2.5 Success metrics
- {{METRIC_1}}
- {{METRIC_2}}

### 2.6 Open questions
- {{OPEN_QUESTION_1}}

## 3. How to fill it

- **2.1 Problem statement:** Describe the user pain point in 2–4 sentences without proposing a technical solution.
- **2.2 Target users:** Name specific personas and their context (e.g. "busy commuter on mobile").
- **2.3 v1 scope:** List the smallest set of capabilities that solves the core problem.
- **2.4 Non-goals:** Be explicit about what you will *not* build in v1 to prevent scope creep.
- **2.5 Success metrics:** Define measurable outcomes (e.g. completion rate, retention, latency target).
- **2.6 Open questions:** List unknowns to resolve with the owner before approval.

## 4. Example - delete me

> **Example - delete me** (fictional app: **Waterlog**)
>
> - **Problem statement:** People trying to drink more water daily forget how much they have had by afternoon and abandon complex nutrition apps that require logging every meal.
> - **Target users:**
>   - Primary: Health-conscious adults who want a 2-tap daily water log.
>   - Secondary: Athletes adjusting intake on workout days.
> - **v1 scope:**
>   - Quick-add preset amounts (250 ml, 500 ml) and custom ml entry.
>   - Configurable daily goal (default 2,000 ml) with progress ring.
>   - 7-day history and current streak counter.
> - **Non-goals:**
>   - Tracking coffee, food, or calories.
>   - Social leaderboards or friend challenges.
> - **Success metrics:**
>   - Logging a drink takes <= 2 taps and < 2 seconds.
>   - >= 60% of test users log water on at least 5 of their first 7 days.

## 5. Done when

- [ ] Problem statement is clear and solution-agnostic.
- [ ] Target users are defined.
- [ ] v1 scope and non-goals are agreed upon with no major open questions remaining.
- [ ] Success metrics are measurable.
- [ ] Header `Status` is set to `Approved` with approver name and date.
