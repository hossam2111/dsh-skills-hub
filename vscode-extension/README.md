# Skills Hub — VS Code Extension

Manage your central library of AI agent **Skills**, **Starter Presets**, **Starter Prompts**, and cross-IDE sync targets right inside VS Code, Cursor, Windsurf, or Antigravity IDE.

## Commands

- **Skills Hub: Open Project Skills Manager** (`skillsHub.open`) — also accessible from the bottom-right `Skills` status bar button and Explorer folder context menu.
- **Skills Hub: Apply Starter Preset** (`skillsHub.quickPreset`) — apply any preset straight to your active workspace folder.
- **Skills Hub: Export Library Bundle (JSON)** (`skillsHub.exportBundle`)
- **Skills Hub: Import Library Bundle (JSON)** (`skillsHub.importBundle`)

## Shared Library

By default, this extension reads and writes the exact same central library used by ZadLoop (`%APPDATA%\ZadLoop\harness\skills-hub` on Windows, `~/Library/Application Support/ZadLoop/harness/skills-hub` on macOS, or `~/.dsh/skills-hub` on Linux), or `SKILLS_HUB_DIR` if set.
