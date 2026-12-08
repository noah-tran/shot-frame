Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Implementation Plan — Shot Frame

## Milestones

### M0: Scaffold & Toolchain
- Configure `package.json`, `manifest.json`, `versions.json`, `tsconfig.json`, `esbuild.config.mjs`, `vitest.config.ts`, `eslint.config.mjs`.
- Install devDependencies with `npm.cmd install`.
- **Acceptance:** `npm.cmd install` succeeds with 0 errors.

### M1: Pure Core Logic (`src/types.ts`, `src/presets.ts`, `src/core/*`)
- Implement `FrameConfig`, `ShotFrameSettings`, curated backdrops, defensive `mergeSettings`, `createPresetId`.
- Implement `geometry.ts` (aspect ratio, 2048px cap, code/quote wrapping & card dimensions).
- Implement `parser.ts` (code/quote detection, embed cursor extraction, filename sanitization, conflict-free path resolution, syntax tokenizer).
- **Acceptance:** Zero Obsidian imports in `src/core/*`.

### M2: Canvas 2D Renderer & Vault I/O (`src/canvas/*`, `src/vault/*`)
- Implement `renderFramedCard` for image, code, and quote sources with gradients, shadows, window chrome, and watermark.
- Implement `io.ts` using Vault API binary read/write, folder creation, and safe clipboard helpers.
- **Acceptance:** Renders cleanly on Canvas 2D without `innerHTML`.

### M3: Studio Modal, Settings Tab & Plugin Entry (`src/ui/*`, `src/main.ts`, `styles.css`)
- Build responsive `ShotFrameModal` (desktop 2-col, mobile stacked, paste fallback zone, preset save/load).
- Build `ShotFrameSettingTab` using `.setHeading()` and sentence case.
- Wire commands, `file-menu`, and `editor-menu` in `src/main.ts`.
- **Acceptance:** `npm.cmd run build` produces `main.js` cleanly.

### M4: Tests, Lint, Docs & Push
- Add Vitest suites in `tests/` (`presets.test.ts`, `geometry.test.ts`, `parser.test.ts`).
- Run `typecheck`, `lint`, `test`, and `build` — all must exit 0.
- Update `README.md` and `CHANGELOG.md`, commit in logical steps, and push `feat/mvp-shot-frame`.
