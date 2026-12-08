---
id: "terminal-first-cdp-debugging-with-sqlite"
slug: "terminal-first-cdp-debugging-with-sqlite"
title: "Why We Built a Terminal-First CDP Browser Debugger Backed by SQLite"
subtitle: "Treating browser network, WebSocket, console, and storage traces as durable queryable data for both engineers and coding agents."
summary: "How Faro separates browser control from observation persistence—streaming Chrome DevTools Protocol traffic into a local SQLite database so humans and MCP agents share one debugging substrate."
status: "published"
category: "engineering"
tags:
  - "rust"
  - "faro"
  - "devtools"
  - "sqlite"
  - "cli"
author: "Matt Miller"
publishedAt: "2026-12-08"
relatedProducts: []
relatedOpenWorks:
  - "faro"
relatedExperiments: []
featured: false
---

## Browser DevTools Are Ephemeral by Default

Browser DevTools are remarkable interactive instruments, yet they treat debugging observations as disposable UI state. Reload a page without remembering to toggle preserve-log and the failing request vanishes. Try to compare two WebSocket frames from ten minutes ago, diff headers across three retries, or hand a coding agent the exact failing request and console trace without pasting four screenshots, and the workflow collapses into manual copy-paste.

We built [Faro](/open-works/faro) (`mfmiller-supply-co/faro`, MIT) around a different mental model: **control a real Chromium-family browser over the Chrome DevTools Protocol (CDP), but capture every observation into a durable local SQLite database.**

```text
Browser -> Chrome DevTools Protocol -> Faro capture -> SQLite -> TUI / CLI / MCP
```

Faro does not embed Chromium and never tries to render web pages inside a terminal. Your app runs in real Chrome, Chromium, or Brave while Faro acts as an out-of-process flight recorder and keyboard-first workbench.

## Five Focused Rust Crates

Keeping the capture pipeline, storage schema, and terminal interface cleanly separated inside a Rust 2024 workspace keeps Faro fast and composable:

- **`crates/core`:** Shared domain records for HTTP exchanges, WebSocket frames, SSE events, console entries, page errors, storage snapshots, and replay attempts.
- **`crates/cdp`:** Async Chrome DevTools Protocol client built on `tokio` and `tokio-tungstenite`, supporting both managed browser launch (`faro --launch-on-start`) and attaching to an already running debug port (`--attach-port 9222`).
- **`crates/capture`:** Normalizes raw CDP event streams—correlating request starts, headers, query parameters, bounded text response bodies, SSE chunks, WebSocket sent/received frames, and live cookie/storage mutations.
- **`crates/store`:** Bundled SQLite persistence via `rusqlite`, storing every session locally so captures can be reopened offline (`faro tui ~/.config/faro/faro.db`) and queried with read-only SQL.
- **`crates/app`:** The `ratatui` + `crossterm` terminal workbench, CLI inspection commands, and MCP server entrypoint.

## Designing for Both Keyboard Muscle Memory and `$EDITOR`

Terminal tools feel cramped when they try to re-implement text editors poorly. Faro handles high-speed navigation and filtering natively inside the TUI—switching across Network, Console, WebSockets, Scripts, Storage, and Cookies with `1`–`6`, drilling into route trees with `j`/`k`/`enter`, copying `curl` commands with `y`, and replaying captured requests with `r`—while handing real editing work straight to your configured `$EDITOR`:

- Press `R` to open a captured request in `nvim`, `code --wait`, or `zed --wait`, tweak headers or payload JSON, save, and replay it through `curl` with full replay status and response metadata saved back into SQLite.
- Open read-only SQL queries, JavaScript console scratch evaluations, and storage/cookie edits in your real editor with your own keybindings.

## One Substrate for Humans and Agents

The unexpected payoff of putting SQLite between the browser and the UI is how cleanly it bridges human debugging and AI-assisted troubleshooting:

1. **Redacted Markdown share bundles:** Select a failing request in the TUI and copy a structured, redacted Markdown bundle containing the route, status, headers, sanitized context, and response excerpt—ready to paste into an issue or chat without leaking auth cookies.
2. **Direct CLI and MCP inspection:** Because the exact same SQLite database backs the TUI, CLI, and MCP server, a coding agent can inspect captured network failures, run read-only SQL across recent requests, or verify a replay after editing code—without brittle headless-browser scraping scripts.

When browser state becomes durable local data instead of transient pixels inside a DevTools panel, debugging stops resetting every time you hit refresh.
