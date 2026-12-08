# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.1] - 2026-12-08

### Changed
- Adopted Obsidian 1.13.0+ declarative `getSettingDefinitions()` API in `ShotFrameSettingTab` (keeping `< 1.13.0` fallback) and removed deprecated `display()` self-call.
- Replaced `app.vault.getFiles()` collision scan with targeted `app.vault.getAbstractFileByPath()` lookup to avoid vault enumeration.

## [0.1.0] - 2026-12-08

### Added
- Complete `prj-template` lifecycle documentation (`PRD.md`, `APP-FLOW.md`, `TRD.md`, `IMPLEMENTATION-PLAN.md`, `TESTING-GUIDE.md`, `AGENTS.md`).
- Zero-dependency HTML5 Canvas 2D renderer (`src/canvas/renderer.ts`) for vault images, syntax-highlighted code blocks, and quote cards with gradients, shadows, window chrome, and optional watermark.
- Responsive Desktop + Mobile `ShotFrameModal` (`src/ui/studio-modal.ts`) with live preview, style presets, clipboard copy, and conflict-safe vault saving.
- `ShotFrameSettingTab` (`src/ui/settings-tab.ts`) and commands / context-menu actions (`src/main.ts`).
- Vitest unit test suites for presets, layout geometry, and markdown/code parsing (`tests/`).
- Standard Obsidian `version-bump.mjs` and GitHub Actions CI + release workflows.
