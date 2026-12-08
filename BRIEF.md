# Project Brief — Shot Frame

You're building a new standalone Obsidian community plugin. Think of it as a local-first screenshot, vault-image, code-block, and quote-card beautifier (similar in spirit to Ray.so / Shots.so, running 100% offline inside Obsidian). Keep it unbranded and local-first, and license it MIT.

## Goal

Users turn raw screenshots, vault images, code blocks, or selected quotes/text into polished, share-ready PNG cards with gradient or theme-matched backdrops, clean window chrome, rounded corners, and soft drop shadows—without leaving Obsidian or uploading anything to a third-party web app.

## Process (follow the `prj-template` lifecycle)

1. Read `docs/00-START-HERE.md` and `AGENTS.md` first.
2. Complete these docs before writing application code:
   - `docs/PRD.md`
   - `docs/APP-FLOW.md`
   - `docs/TRD.md`
   - `docs/IMPLEMENTATION-PLAN.md`
   - `docs/TESTING-GUIDE.md`
   - Update `AGENTS.md` with repo-specific build/test/lint rules.
3. In `docs/PRD.md`, propose **3 neutral plugin names** (working name: **Shot Frame** / `shot-frame`). No third-party brand names (no Ray, Shots, macOS, Apple) and do not include `"Obsidian"` in the plugin name or ID.
4. **STOP** after the docs are ready and wait for user approval before writing any application code or package scaffolding.

## MVP Scope (local-only, zero network)

### Entry Points
- **Vault image context menu:** Right-click any image in Editor (Live Preview / Reading View) or File Explorer -> *Beautify image*.
- **Selection / code block:** Command or editor context menu on selected code block or quote/text -> *Create styled card from selection*.
- **Clipboard image:** Command -> *Beautify image from clipboard* (reads image from clipboard, renders in the studio modal).

### Studio Modal (Live HTML5 Canvas 2D Preview)
- **Backdrops:** 8–12 curated linear/mesh gradient presets, solid colors (including Obsidian theme CSS variables), transparent backdrop, and a custom 2-stop gradient picker.
- **Window / frame chrome:** Minimal window dots (colored or monochrome), optional title bar text, hairline border, or frameless.
- **Layout controls:** Padding, border radius, drop shadow intensity, aspect ratio (`Auto`, `16:9`, `4:3`, `4:5`, `1:1`), and output scale (`1x` / `2x`).
- **Code & quote cards:** Clean monospace code rendering (optional filename header & line numbers) and typography quote cards (optional note title attribution) rendered onto Canvas 2D without `innerHTML` or external rendering services.
- **Optional caption / footer watermark:** Off by default; configurable text.
- **Style presets:** Save, rename, and reuse favorite presets in plugin settings.

### Output Actions
- **Copy PNG to clipboard:** One-click copy as PNG, with a clear fallback `Notice` on mobile WebViews where `ClipboardItem` image writes are unsupported.
- **Save PNG into vault:** Configurable output folder (or same folder as source image), conflict-safe filename, and optional auto-insert `![[...]]` or replace original embed.

### Performance & Mobile
- Pure HTML5 **Canvas 2D API**—no heavy UI frameworks, no WASM, no native binaries.
- Responsive modal layout (side-by-side on desktop, stacked preview + touch-friendly controls on mobile), `isDesktopOnly: false`.

## Phase 2 (design in `docs/TRD.md`, don't build yet)

- Batch frame multiple selected images with a chosen preset.
- Lightweight markup overlays (arrow, highlight box, blur/redact region) before export.
- Custom vault image as backdrop.

## Hard Constraints

- **Zero network calls in MVP.** No telemetry, no external font/icon CDNs, no remote rendering APIs.
- **Follow Obsidian developer policies & plugin guidelines:**
  - Use the Vault API rather than the raw adapter where possible.
  - No `innerHTML` (use Obsidian DOM helpers `createEl`, `createDiv`, `setText`).
  - Sentence case in all UI copy and command names.
  - Theme via Obsidian CSS variables.
  - Zero default hotkeys.
  - `isDesktopOnly: false`, and verify mobile behavior.
  - TypeScript + official `obsidian-sample-plugin` esbuild setup, no heavy UI frameworks.
  - License: MIT.

## Testing

- **Unit tests (Vitest):** Preset schema/serialization, aspect-ratio & scaling geometry math, filename sanitization/conflict resolution, and code/quote line-wrapping layout math.
- **Manual checklist in `docs/TESTING-GUIDE.md`:** Desktop + Mobile, light/dark themes, large (4K) screenshots, clipboard copy vs vault save, and every command.
- Document all commands and settings in `README.md`.

## Git

- Work on a feature branch (or continue from `feat/initial-template` / create a dedicated `feat/...` branch).
- Commit in logical steps and push the branch when done.
- Do not open a Pull Request.
