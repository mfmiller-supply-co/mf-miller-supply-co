---
id: "faro"
slug: "faro"
name: "faro"
summary: "Terminal-first browser debugging workbench in Rust 2024—capturing Chrome DevTools Protocol network, WebSocket, console, and storage observations into a durable local SQLite database for TUI, CLI, SQL, and MCP inspection."
kind: "tool"
status: "published"
lifecycleStatus: "published"
license: "MIT"
languages:
  - "Rust"
repositoryUrl: "https://github.com/mfmiller-supply-co/faro"
documentationUrl: "https://github.com/mfmiller-supply-co/faro#readme"
relatedExperiments: []
relatedArticles:
  - "terminal-first-cdp-debugging-with-sqlite"
highlights:
  - "Controls a real Chromium-family browser over Chrome DevTools Protocol (CDP) and writes structured captures into a durable local SQLite database (Browser -> CDP -> Faro capture -> SQLite -> TUI / CLI / MCP)."
  - "Network request tree with route drilldown, filters, presets, SSE parsing, WebSocket frame stream inspection, curl export, and persisted curl replay history."
  - "Console logs, page errors, storage/cookie snapshots with live mutation tracking, and $EDITOR handoff for JavaScript scratch evaluation, SQL, and request editing."
  - "Read-only SQL editor in the TUI plus agent-ready CLI, MCP server, and redacted Markdown share bundles for handing clean request context to humans or coding agents."
lastVerifiedAt: "2026-12-08"
---

## Terminal-First Browser Debugging With a Durable Capture Database

**Faro** is a terminal-first browser debugging workbench for frontend and full-stack development. Rather than embedding Chromium or attempting to render web pages in the terminal, Faro launches or attaches to a real Chromium-family browser over the Chrome DevTools Protocol (CDP) and records network traffic, WebSockets, console logs, page errors, storage snapshots, and mutations into a local SQLite database.

```text
Browser -> Chrome DevTools Protocol -> Faro capture -> SQLite -> TUI / CLI / MCP
```

Because observations are persisted locally in SQLite, debugging sessions outlive page reloads and browser restarts—and can be queried identically from the interactive TUI, command line, read-only SQL, or an MCP server.

## Core Capabilities

- **Network & Route Drilldown:** Structured network request tree with route drilldown, filter presets, headers, query parameters, request/response bodies, Server-Sent Events (SSE) parsing, inline image previews where supported, `curl` copy, and persisted `curl` replay history.
- **WebSocket Frame Stream:** Live sent/received WebSocket traffic view with payload inspection and filtering.
- **Console, Errors & `$EDITOR` Handoff:** Inspect console output and page errors, evaluate JavaScript scratch buffers in `$EDITOR`, edit replay payloads, and run read-only SQL queries directly from your editor.
- **Storage & Cookies:** View captured storage and cookie snapshots alongside live mutation events.
- **Agent-Ready Context Sharing:** Copy a redacted Markdown share bundle for any selected request, or connect coding agents directly through Faro's CLI and MCP server for capture, inspection, replay, and read-only SQL.

## Quickstart

Requires Rust stable (Edition 2024), a Chromium-family browser, and `curl` for request replay:

```sh
git clone https://github.com/mfmiller-supply-co/faro.git
cd faro
cargo install --path crates/app

# Launch the TUI against a local app (press `o` to launch browser & capture)
faro http://localhost:5173
```
