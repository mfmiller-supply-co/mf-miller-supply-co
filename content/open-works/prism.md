---
id: "prism"
slug: "prism"
name: "prism"
summary: "Fast, minimal, keyboard-driven desktop markdown vault reader built with Tauri 2, React, and Rust—running as an always-on-top sidebar for existing Obsidian, Logseq, or plain-markdown vaults."
kind: "tool"
status: "published"
lifecycleStatus: "published"
license: "MIT"
languages:
  - "TypeScript"
  - "Rust"
  - "Lua"
repositoryUrl: "https://github.com/mfmiller-supply-co/prism"
documentationUrl: "https://github.com/mfmiller-supply-co/prism#readme"
relatedExperiments: []
relatedArticles: []
highlights:
  - "Native desktop builds for macOS (.dmg), Windows (.msi), and Linux (.deb, .AppImage) via Tauri 2 + React + Rust (v0.8.0)."
  - "Reads existing Obsidian, Logseq, or plain-markdown vaults without mutating them unless explicitly asked—staying accessible as an always-on-top sidebar toggled by a global hotkey."
  - "Vim-style navigation (j/k, gg/G, /), ranked fuzzy file search, full-text vault search, [[wiki links]] with hover transclusion, link graph explorer, tags, quick inbox capture, and $EDITOR handoff with auto-reload."
  - "Extensible via Lua scripting and React UI plugins, 14 built-in themes plus custom TOML themes, and per-vault .prism.toml keybinding overrides."
lastVerifiedAt: "2026-12-08"
---

## A Calm, Read-First Sidebar for Existing Markdown Vaults

**Prism** is a fast, minimal desktop application for reading and navigating local markdown vaults. Built with Tauri 2, React, and Rust, it sits out of the way as an always-on-top sidebar summoned with a configurable global hotkey (`Ctrl+Space` by default) and reads your existing Obsidian, Logseq, or plain-markdown directory without rewriting files unless you explicitly ask.

## Core Capabilities

- **Keyboard-Driven Reading:** Vim-style movement (`j`/`k`, `gg`/`G`, `/`), a `Ctrl+K` command palette, ranked fuzzy search (`Ctrl+F`), full-text vault search with line-number context (`Ctrl+S`), and one-key `$EDITOR` handoff (`n`) with automatic reload on save.
- **Wiki Links, Transclusion & Graph:** Full `[[note]]`, `[[path/note]]`, `[[note|display]]`, and `[[note#heading]]` resolution with autocomplete, inline hover transclusion previews, frontmatter/inline `#tag` filtering, and a text-based link graph explorer.
- **Daily Notes, Templates & Quick Capture:** Append timestamped bullets to your inbox (`Ctrl+.`), open daily notes, toggle todos, and instantiate templates with `{{date}}` and `{{title}}` variables.
- **Lua Plugins & TOML Configuration:** Extend Prism with Lua scripts and React UI extensions, choose from 14 built-in light/dark themes or custom `~/.config/prism/themes/*.toml` palettes, and override shortcuts globally or per vault via `.prism.toml`.

## Install or Build From Source

Prebuilt installers (`.dmg`, `.msi`, `.deb`, `.AppImage`) are published on [GitHub Releases](https://github.com/mfmiller-supply-co/prism/releases/latest), or build directly from source with Rust stable and Node.js 18+:

```sh
git clone https://github.com/mfmiller-supply-co/prism.git
cd prism
npm install
npm run tauri build
```
