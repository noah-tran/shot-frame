Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Application Flow (APP-FLOW) — Shot Frame

## 1. High-Level User Flow

```mermaid
flowchart TD
    User(["User in Obsidian"]) --> FileMenu["File Explorer: Right-click image -> Beautify image"]
    User --> EditorMenu["Editor: Right-click image embed or selection"]
    User --> CmdPalette["Command Palette"]

    CmdPalette -->|"Beautify image at cursor"| CheckEmbed{"Embed at cursor?"}
    CheckEmbed -->|"Yes"| LoadVaultImg["Load image binary via Vault API"]
    CheckEmbed -->|"No"| NoticeNoEmbed["Notice: Place cursor on an image embed"]

    CmdPalette -->|"Create styled card from selection"| CheckSel{"Selection non-empty?"}
    CheckSel -->|"Yes"| ParseSel["Parse fenced code vs quote"]
    CheckSel -->|"No"| NoticeNoSel["Notice: Select a code block or text first"]

    CmdPalette -->|"Beautify image from clipboard"| ReadClip["Try Clipboard.read()"]
    ReadClip -->|"Image found"| StudioModal
    ReadClip -->|"Empty / Unsupported"| PasteFallback["Open Studio Modal with Paste/Drop Zone"]

    FileMenu --> LoadVaultImg
    EditorMenu -->|"On image embed"| LoadVaultImg
    EditorMenu -->|"On text selection"| ParseSel

    LoadVaultImg --> StudioModal["Shot Frame Studio Modal (Live Canvas 2D)"]
    ParseSel --> StudioModal
    PasteFallback -->|"User pastes image"| StudioModal

    StudioModal -->|"Copy PNG"| ClipboardWrite{"ClipboardItem supported?"}
    ClipboardWrite -->|"Yes"| NoticeCopied["Notice: Copied PNG to clipboard"]
    ClipboardWrite -->|"No (mobile WebView)"| NoticeFallback["Notice: Clipboard unsupported; save to vault instead"]

    StudioModal -->|"Save to vault"| SaveVault["Save unique PNG via Vault API"]
    SaveVault --> SaveBehavior{"Editor context & setting?"}
    SaveBehavior -->|"save-only"| NoticeSaved["Notice: Saved path"]
    SaveBehavior -->|"insert-after"| InsertLink["Insert ![[...]] after cursor/embed"]
    SaveBehavior -->|"replace-embed"| ReplaceLink["Replace original embed with framed link"]
```

## 2. Screen & Modal Inventory

1. **Shot Frame Studio Modal (`ShotFrameModal`)**
   - **Desktop (`> 760px`):** Two-column layout — left/center live checkerboard preview surface with dimension/scale readout (`W × H px @2x`) and action bar (`Copy PNG`, `Save to vault`, `Reset`); right scrollable controls panel.
   - **Mobile (`<= 760px`):** Stacked layout — compact preview on top (`max-height: 42vh`), touch-friendly controls below, full-width action buttons.
   - **Clipboard Empty State:** When opened via *Beautify image from clipboard* without an available image, displays an interactive paste/drop zone (`Ctrl/Cmd+V` or file picker input) so the user can still supply an image locally without failing.
2. **Plugin Settings Tab (`ShotFrameSettingTab`)**
   - Sections using Obsidian `.setHeading()`: **Output**, **Default frame**, **Watermark**, **Saved presets**.

## 3. Error & Edge States

- **Non-image file or unresolved link:** Show a clear sentence-case `Notice` and do not open a broken modal.
- **4K+ oversized image:** Automatically cap logical canvas dimensions (`2048px` max edge before `outputScale`) so mobile WebViews do not run out of memory.
- **Clipboard image write blocked (iOS/Android WebView):** Catch error cleanly, show `Notice` instructing user to tap *Save to vault*.
- **Filename collision:** Increment suffix (`-2`, `-3`, ...) via `resolveUniqueOutputPath` without overwriting existing vault files.
