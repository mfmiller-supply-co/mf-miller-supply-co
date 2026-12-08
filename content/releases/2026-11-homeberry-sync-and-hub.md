---
id: "release-2026-11-homeberry-sync-and-hub"
slug: "homeberry-sync-and-hub-open-source"
title: "Open-Sourced homeberry-sync and homeberry-hub"
summary: "Published Homeberry's Rust E2EE CRDT sync workspace (homeberry-sync) and single-binary self-hosted household server (homeberry-hub) under dual MIT / Apache-2.0 licenses, alongside the active blind TLS 1.3 homeberry-relay."
status: "published"
version: "0.1.5"
date: "2026-11-30"
scope: "open-work"
productSlug: "homeberry"
openWorkSlug: "homeberry-hub"
highlights:
  - "Published homeberry-sync: four-crate Rust 2024 workspace with yrs CRDT merging, HBSYNC01 ChaCha20-Poly1305 envelopes, and embeddable Axum + SQLite zero-knowledge mailbox sync."
  - "Published homeberry-hub: single-binary self-hosted household sync, live presence, and encrypted backup server."
  - "Moved zero-knowledge mailbox sync and live presence into homeberry-sync and homeberry-hub, while keeping homeberry-relay active as the stateless, open-source blind TLS 1.3 forwarding relay (PRLY0001) for one-click Away-from-Home Hub access or self-hosted relay deployments."
externalUrl: "https://github.com/homeberry-app/homeberry-hub"
---

Privacy claims matter most when independent engineers can audit both the cryptography and the server binary directly. `homeberry-sync` and `homeberry-hub` are publicly available under dual MIT / Apache-2.0 licenses, consolidating zero-knowledge mailbox sync and live presence into the shared Rust CRDT workspace and Hub binary. Alongside them, [`homeberry-relay`](/open-works/homeberry-relay) remains actively maintained under MIT as the stateless blind TLS 1.3 forwarding relay enabling one-click Away-from-Home Hub access (or self-hosted relay deployments) without VPNs or router port forwarding.
