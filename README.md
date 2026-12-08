# Shot Frame

> Local-first screenshot, vault-image, code-block, and quote-card beautifier for Obsidian (Desktop & Mobile, MIT).

Turn raw screenshots, embedded vault images, code blocks, and quotes into polished PNG cards with gradient or theme-matched backdrops, window chrome, rounded corners, and soft drop shadows—100% offline inside Obsidian.

## Features

- **100% local & offline:** Rendered with the browser HTML5 Canvas 2D API. Zero network calls, zero telemetry, zero external assets.
- **Multiple entry points:**
  - Right-click any image in the File Explorer or Editor -> **Beautify image**.
  - Select a fenced code block or quote/text -> **Create styled card from selection**.
  - Run **Beautify image from clipboard** (with a paste/drop fallback if clipboard read is empty).
- **Live Studio Modal:**
  - 10 curated backdrops (linear/mesh gradients, theme solid, transparent) + custom 2-stop gradient & angle picker.
  - Window chrome options: colored dots, monochrome dots, hairline border, or frameless + optional title bar text.
  - Padding, border radius, shadow intensity, aspect ratio (`Auto`, `16:9`, `4:3`, `4:5`, `1:1`), and `1x` / `2x` output scale.
  - Code cards (dark/light theme, line numbers, zero-dependency syntax highlighting) and quote cards (wrapped typography + attribution).
  - Optional footer watermark and reusable saved presets.
- **Desktop & Mobile (`isDesktopOnly: false`):** Responsive stacked layout on mobile, with graceful fallback notice if a mobile WebView blocks binary clipboard writes.

## Commands

All commands have **no default hotkeys**; bind your own in **Settings -> Hotkeys**.

| Command | Description |
| :--- | :--- |
| **Beautify image at cursor** | Opens the Studio Modal for the `![[...]]` or `![](...)` image under the editor cursor. |
| **Create styled card from selection** | Opens the Studio Modal for the selected fenced code block or quote/text. |
| **Beautify image from clipboard** | Reads an image from the clipboard into the Studio Modal (or opens a paste/drop zone). |

## Settings

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Output folder** | `_framed` | Vault folder for saved PNGs (leave empty to save beside the source file). |
| **Filename suffix** | `-framed` | Appended before `.png` with automatic `-2`, `-3` conflict resolution. |
| **After saving from an editor** | `Insert link below current line` | Choose `Save file only`, `Insert link below current line`, or `Replace original image embed`. |
| **Use standard markdown links** | `Off` | Insert `![](path.png)` instead of `![[path.png]]`. |
| **Default frame & watermark** | `Aurora indigo`, `Color dots`, `2x` | Initial styling applied when opening the Studio Modal. |
| **Saved presets** | `[]` | Manage custom style presets saved from the Studio Modal. |

## Development

```powershell
npm.cmd install
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

To test manually in a vault, copy `main.js`, `manifest.json`, and `styles.css` into `<your-vault>/.obsidian/plugins/shot-frame/` and enable **Shot Frame** in Community Plugins.

## Privacy & Offline Notice

Shot Frame makes **zero network requests** and stores all settings and presets locally in your vault's plugin data.

## License

[MIT](LICENSE)
