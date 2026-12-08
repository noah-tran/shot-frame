# Shot Frame

[![GitHub release](https://img.shields.io/github/v/release/noah-tran/shot-frame)](https://github.com/noah-tran/shot-frame/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Platform: Desktop & Mobile](https://img.shields.io/badge/Platform-Desktop%20%26%20Mobile-purple)

An unbranded, local-first Obsidian community plugin for turning screenshots, vault images, code blocks, and quotes into styled PNG cards with gradient backdrops, window chrome, rounded corners, and soft drop shadows—on both Desktop and Mobile (`minAppVersion: 1.6.0`).

## Features

- **100% local & offline:** Rendered using the browser HTML5 Canvas 2D API. Zero network calls, zero telemetry, and zero external font/icon CDNs.
- **Multiple entry points:**
  - Right-click any image in the File Explorer or Editor → **Beautify image**.
  - Select a fenced code block or quote/text → **Create styled card from selection**.
  - Run **Beautify image from clipboard** (with a paste/drop fallback if the clipboard is empty).
- **Live Studio Modal:**
  - 10 curated backdrops (linear/mesh gradients, theme solid, transparent) plus a custom 2-stop gradient & angle picker.
  - Window chrome options: colored dots, monochrome dots, hairline border, or frameless, with optional title bar text.
  - Adjustable padding, border radius, shadow intensity, aspect ratio (`Auto`, `16:9`, `4:3`, `4:5`, `1:1`), and output scale (`1x` / `2x`).
  - Code cards (dark/light theme, line numbers, zero-dependency syntax highlighting) and quote cards (wrapped typography + attribution).
  - Optional footer watermark and reusable saved presets.
- **Desktop & Mobile (`isDesktopOnly: false`):** Responsive stacked layout on mobile, with a clear fallback notice if a mobile WebView blocks binary clipboard writes.

---

## Installation

### Community Plugins (after listing approval)
1. Open **Settings → Community plugins** in Obsidian.
2. Search for **Shot Frame**, then click **Install** and **Enable**.

### Using BRAT (beta / pre-listing)
1. Install the [BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin.
2. Click **Add Beta plugin** and enter `noah-tran/shot-frame`.
3. Enable **Shot Frame** in **Settings → Community plugins**.

### Manual installation
1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest GitHub Release](https://github.com/noah-tran/shot-frame/releases/latest).
2. Create `<YourVault>/.obsidian/plugins/shot-frame/` and copy those three files into it.
3. Reload Obsidian and enable **Shot Frame** in **Settings → Community plugins**.

---

## Quick start

1. Right-click any image in your vault (or place your cursor on an image embed) and choose **Beautify image**—or select a code block / quote and run **Create styled card from selection**.
2. Adjust backdrop, chrome, padding, aspect ratio, and scale in the live Studio Modal.
3. Click **Copy PNG** or **Save to vault** (automatically inserts or replaces the link based on your settings).

---

## Commands

No default hotkeys are shipped. You can bind your own hotkeys in **Settings → Hotkeys**:

| Command | Description |
| :--- | :--- |
| **Beautify image at cursor** | Opens the Studio Modal for the `![[...]]` or `![](...)` image under the editor cursor. |
| **Create styled card from selection** | Opens the Studio Modal for the selected fenced code block or quote/text. |
| **Beautify image from clipboard** | Reads an image from the clipboard into the Studio Modal (or opens a paste/drop zone). |

---

## Settings

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Output folder** | `_framed` | Vault folder for saved PNGs (leave empty to save beside the source file). |
| **Filename suffix** | `-framed` | Appended before `.png` with automatic `-2`, `-3` conflict resolution. |
| **After saving from an editor** | `Insert link below current line` | Choose `Save file only`, `Insert link below current line`, or `Replace original image embed`. |
| **Use standard markdown links** | `Off` | Insert `![](path.png)` instead of `![[path.png]]`. |
| **Default frame & watermark** | `Aurora indigo`, `Color dots`, `2x` | Initial styling applied when opening the Studio Modal. |
| **Saved presets** | `[]` | Manage custom style presets saved from the Studio Modal. |

---

## Privacy & network usage

This release makes **zero network requests**, collects zero telemetry, and stores all settings and presets locally inside your Obsidian vault.

---

## Development & testing

```bash
npm install
npm test
npm run lint
npm run build
```

> **Windows PowerShell note:** If `npm.ps1` is blocked by execution policy, use `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run build`.

---

## License

Copyright (c) 2026 [noah-tran](https://github.com/noah-tran)

Licensed under the [MIT License](LICENSE).
