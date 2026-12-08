---
title: "Colophon · M.F. Miller Supply Co."
description: "How mfmillersupplyco.com is engineered: static export, Rust/WASM, Command Bus, zero trackers, and Agent-Ready Markdown."
url: "https://mfmillersupplyco.com/colophon"
updated: "2026-12-08"
---

# Colophon — How M.F. Miller Supply Co. Is Built

- **Static Export & Edge:** Next.js 16 static HTML export hosted on Cloudflare Pages; zero trackers, zero cookies, zero analytics pixels. Direct contact runs via Cloudflare Pages Functions + Turnstile + D1 + Cloudflare Email Sending.
- **Rust / WebAssembly Lab:** Four Rust 2024 crates (`studio-math`, `studio-geometry`, `studio-demos`, `studio-wasm`) compiled via `wasm-bindgen` + `wasm-opt` and run off-thread in a Web Worker.
- **Canonical Command Bus:** One React-free `@studio/commands` registry powering header buttons, `⌘K`, keyboard shortcuts, and `/data/capabilities.json`.
- **Agent-Ready Markdown:** Zero-cost Cloudflare middleware serves deterministic `/md/*` twins on `Accept: text/markdown`, paired with `/llms.txt`, `/llms-full.txt`, `/.well-known/api-catalog`, and `/.well-known/agent-skills/index.json`.
- **Typography & Source:** Self-hosted variable Geist, Geist Mono, and Newsreader; public source at https://github.com/mfmiller-supply-co/mf-miller-supply-co.
