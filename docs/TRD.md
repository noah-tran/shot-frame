Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Technical Requirements Document (TRD) — Shot Frame

## 1. Stack & Tooling

- **Language:** TypeScript (strict mode, `target: "ES2018"`).
- **Platform:** Obsidian Desktop & Mobile (`minAppVersion: "1.6.0"`, `isDesktopOnly: false`).
- **Runtime Dependencies:** `0` external runtime packages. Rendering uses standard browser HTML5 **Canvas 2D API**.
- **Build & Test:** `esbuild` (CJS bundle to `main.js`), `vitest` (unit tests), `eslint` + `eslint-plugin-obsidianmd` (linting).
- **License:** MIT.

## 2. Module Architecture

```text
src/
├── types.ts              # Shared domain interfaces & union types
├── presets.ts            # Curated backdrops, defaults, clamping, safe settings merge
├── core/
│   ├── geometry.ts       # Pure aspect-ratio, scaling cap, line-wrap & card layout math
│   └── parser.ts         # Pure selection parser, embed extractor, path/link helpers, code tokenizer
├── canvas/
│   └── renderer.ts       # Canvas 2D backdrop, shadow, chrome, image/code/quote & watermark renderer
├── vault/
│   └── io.ts             # Vault API binary read/write, folder creation, clipboard helpers
├── ui/
│   ├── studio-modal.ts   # Responsive Desktop/Mobile Studio Modal (Obsidian DOM helpers only)
│   └── settings-tab.ts   # PluginSettingTab using .setHeading() and sentence case
└── main.ts               # Plugin lifecycle, commands, file-menu & editor-menu registration
```

## 3. Data Schemas

### `FrameConfig`
- `backdropId`: string (`"aurora-indigo"`, ..., `"theme-solid"`, `"transparent"`, `"custom"`)
- `customStart`: hex string (`#6366f1`)
- `customEnd`: hex string (`#ec4899`)
- `customAngle`: number (`0..360`)
- `chrome`: `"dots-color" | "dots-mono" | "border" | "none"`
- `windowTitle`: string
- `padding`: number (`16..160`)
- `borderRadius`: number (`0..40`)
- `shadowIntensity`: number (`0..100`)
- `aspectRatio`: `"auto" | "16:9" | "4:3" | "4:5" | "1:1"`
- `outputScale`: `1 | 2`
- `cardTheme`: `"dark" | "light"`
- `fontSize`: number (`12..24`)
- `showLineNumbers`: boolean
- `attribution`: string
- `showWatermark`: boolean
- `watermarkText`: string

### `ShotFrameSettings`
- `outputFolder`: string (default `"_framed"`, empty string = same folder as source)
- `filenameSuffix`: string (default `"-framed"`)
- `saveBehavior`: `"save-only" | "insert-after" | "replace-embed"`
- `useMarkdownLinks`: boolean (default `false` -> wikilinks `![[...]]`)
- `defaultConfig`: `FrameConfig`
- `savedPresets`: `SavedPreset[]`

## 4. Canvas 2D Rendering & Memory Safety

- Logical canvas dimensions are computed in `computeCanvasLayout()` and capped at `MAX_LOGICAL_DIMENSION = 2048` so 4K+ screenshots scale down proportionally before applying `outputScale` (`1x` or `2x`).
- Rounded rectangles use a manual `quadraticCurveTo` path helper (`drawRoundedRectPath`) instead of `ctx.roundRect` for broad WebView compatibility.
- Export uses `canvas.toBlob(..., "image/png")` -> `Blob.arrayBuffer()` -> `app.vault.createBinary(...)`.

## 5. Obsidian Developer Policy Compliance

| Requirement | Implementation |
| :--- | :--- |
| Zero network calls | Pure local Canvas 2D; no `fetch`, `requestUrl`, or remote URLs. |
| No `innerHTML` | Built exclusively with Obsidian `createDiv`, `createEl`, `setText`, `Setting`. |
| Vault API over adapter | Uses `app.vault.readBinary`, `app.vault.createFolder`, `app.vault.createBinary`, `normalizePath`. |
| Sentence case UI | All commands, headings, settings, and notices use sentence case. |
| No default hotkeys | Commands register without `hotkeys`. |
| Mobile parity | `isDesktopOnly: false`; responsive CSS; graceful clipboard fallback notice. |

## 6. Phase 2 Design (Not Built in MVP)

1. **Batch framing:** Multi-select images in File Explorer -> apply a saved preset to all selected files.
2. **Markup overlays:** Pre-export vector arrows, highlight boxes, and pixelation/blur redaction rectangles on Canvas 2D.
3. **Custom vault image backdrop:** Select a vault image as a blurred/dimmed background layer behind the framed card.
