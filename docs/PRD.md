Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Product Requirements Document (PRD) — Shot Frame

## 1. Overview & Vision

Shot Frame is a standalone, unbranded, local-first, MIT-licensed Obsidian community plugin that turns raw screenshots, vault images, code blocks, and selected quotes into polished, share-ready PNG cards directly inside Obsidian.

### Core Principles
- **100% Local-first & offline:** All rendering runs locally via HTML5 Canvas 2D. Zero network calls, zero telemetry, zero external font/icon CDNs.
- **Unbranded & neutral:** No third-party brand names (no Ray, Shots, macOS, Apple) and no `"Obsidian"` in the plugin name, ID, or command names.
- **Obsidian-native:** Follows official Obsidian plugin guidelines—Vault API over raw adapter where possible, no `innerHTML`, sentence case UI, CSS variables for theming, zero default hotkeys, and full desktop + mobile parity (`isDesktopOnly: false`).

## 2. Proposed Plugin Names (3 Neutral Options)

| Option | Display Name | Plugin ID | Tagline | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **1 (Selected)** | **Shot Frame** | `shot-frame` | Beautify screenshots, vault images, code blocks, and quotes into styled PNG cards locally. | Short, memorable, high discoverability for screenshot/image framing. |
| **2** | **Card Frame** | `card-frame` | Frame images, code snippets, and quotes with gradients and shadows inside your vault. | Slightly broader toward code/quote cards, less obvious for screenshots. |
| **3** | **Canvas Studio** | `canvas-studio` | Local studio for framing images and text into shareable PNG cards. | Risks confusion with Obsidian's built-in Canvas feature. |

## 3. Problem Statement

Obsidian users frequently capture screenshots, write code blocks, and collect quotes in their notes, then want to share them in blog posts, documentation, or social feeds—or simply make embeds look cohesive inside their vault. Currently, users must export assets to external web tools, paste sensitive screenshots into third-party websites, manually crop/re-import, and re-link them back into Markdown.

## 4. Target Users

- **Primary:** Developers, technical writers, and knowledge workers who share code snippets, UI screenshots, and quotes from Obsidian notes.
- **Secondary:** PKM users who want clean, consistent visual framing for images embedded inside their vaults.

## 5. v1 MVP Scope (Must-Haves)

### Entry Points
- **Vault image context menu:** Right-click any image in Editor (Live Preview / Reading View) or File Explorer -> *Beautify image*.
- **Editor cursor command:** Command *Beautify image at cursor* when cursor is on a `![[...]]` or `![](...)` image embed.
- **Selection / code block:** Command or editor context menu on selected code block or quote/text -> *Create styled card from selection*.
- **Clipboard image:** Command -> *Beautify image from clipboard*.

### Studio Modal (Live HTML5 Canvas 2D Preview)
- **Backdrops:** 10 curated options (linear/radial-mesh gradients, theme-matched solid color, transparent) plus custom 2-stop gradient color pickers and angle slider.
- **Window / frame chrome:** Colored window dots, monochrome window dots, hairline border, or frameless, with optional title text.
- **Layout controls:** Padding, border radius, drop shadow intensity, aspect ratio (`Auto`, `16:9`, `4:3`, `4:5`, `1:1`), and output scale (`1x` / `2x`).
- **Code & quote cards:** Clean monospace code rendering (dark/light card theme, optional filename header, line numbers, zero-dependency syntax highlighting) and editorial quote cards (wrapped typography, optional note-title attribution).
- **Watermark / caption:** Optional subtle footer text (off by default).
- **Saved presets:** Save, apply, and delete reusable style presets in plugin settings.

### Output Actions
- **Copy PNG to clipboard:** One-click copy as PNG with graceful fallback `Notice` on mobile WebViews where `ClipboardItem` image writes are unsupported.
- **Save PNG into vault:** Configurable output folder (or same folder as source), conflict-safe filename (`-2`, `-3`, ...), and configurable post-save behavior (`save-only`, `insert-after`, `replace-embed`).

## 6. Non-Goals (Explicitly Out of Scope for v1)

- Cloud sync, remote rendering APIs, or external font/icon fetching.
- Multi-image batch framing (deferred to Phase 2).
- Markup annotations (arrows, blur/redact regions, freehand drawing; deferred to Phase 2).
- Custom vault image as backdrop (deferred to Phase 2).
- Video or animated GIF framing.

## 7. Success Metrics

- Opening the Studio Modal and exporting a framed PNG takes `<= 3` clicks/taps.
- Pure Canvas 2D render completes in `< 100ms` for typical images and stays memory-safe on 4K screenshots via logical dimension capping.
- Passes `typecheck`, `eslint-plugin-obsidianmd` (`0` errors), Vitest unit tests, and `esbuild` production build cleanly.
