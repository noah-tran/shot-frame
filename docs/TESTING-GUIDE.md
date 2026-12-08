Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Testing Guide — Shot Frame

## 1. Automated Tests (Vitest)

Run all unit tests:
```powershell
npm.cmd run test
```

### Covered Modules
- `tests/presets.test.ts`: Default settings, `mergeSettings` defensive clamping & invalid input resilience, `createPresetId` slugification & collision suffixing, backdrop lookup.
- `tests/geometry.test.ts`: `parseAspectRatio`, `computeCanvasLayout` (`auto`, `16:9`, `4:3`, `4:5`, `1:1`), 2048px logical dimension cap on 4K images, `wrapCodeLines`, `wrapQuoteLines`, code/quote card sizing.
- `tests/parser.test.ts`: `parseSelectionSource` (fenced backticks/tildes, language extraction, blockquote stripping, attribution), `extractImageEmbedAtCursor` (wikilink + markdown embed detection), `sanitizeFilename`, `resolveUniqueOutputPath`, `formatVaultImageLink`, `tokenizeCodeLine`.

## 2. Static Checks

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

## 3. Manual QA Checklist

### Desktop (Windows / macOS / Linux)
- [ ] Right-click a PNG/JPG/WebP image in File Explorer -> **Beautify image** opens Studio Modal with live preview.
- [ ] Right-click an image embed (`![[...]]` and `![](...)`) in Live Preview -> **Beautify image** opens Studio Modal.
- [ ] Place cursor inside an image embed and run command **Beautify image at cursor**.
- [ ] Select a fenced code block and run **Create styled card from selection** -> code renders with syntax colors and optional line numbers.
- [ ] Select a blockquote or plain paragraph and run **Create styled card from selection** -> quote card renders with note title attribution.
- [ ] Copy an image to OS clipboard and run **Beautify image from clipboard** -> loads directly into Studio Modal; if clipboard is empty, paste zone accepts `Ctrl/Cmd+V`.
- [ ] Test **Copy PNG** and paste into another app.
- [ ] Test **Save to vault** with all 3 `saveBehavior` modes (`save-only`, `insert-after`, `replace-embed`) and verify duplicate saves increment `-2`, `-3`.
- [ ] Save a custom style preset, reload Obsidian, and verify preset persists.
- [ ] Verify both **Light** and **Dark** Obsidian themes (including `Theme solid` backdrop).
- [ ] Test a 4K screenshot (`3840x2160`) and verify fast preview & clean export.

### Mobile (iOS / Android)
- [ ] Open Studio Modal on mobile viewport -> stacked layout fits cleanly without horizontal overflow.
- [ ] Touch sliders, swatches, and action buttons are comfortably tappable.
- [ ] Tap **Save to vault** -> writes PNG cleanly into vault folder.
- [ ] Tap **Copy PNG** on a WebView that blocks binary clipboard writes -> shows clear fallback `Notice` without throwing.
