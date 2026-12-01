---
id: "release-2026-11-homeberry-sync-and-hub"
slug: "homeberry-sync-and-hub-open-source"
title: "Open-Sourced homeberry-sync and homeberry-hub"
summary: "Published Homeberry's Rust E2EE CRDT sync workspace (homeberry-sync) and single-binary self-hosted household server (homeberry-hub) under dual MIT / Apache-2.0 licenses, superseding the archived homeberry-relay."
status: "published"
version: "0.1.5"
date: "2026-11-30"
scope: "open-work"
productSlug: "homeberry"
openWorkSlug: "homeberry-hub"
highlights:
  - "Published homeberry-sync: four-crate Rust 2024 workspace with yrs CRDT merging, HBSYNC01 ChaCha20-Poly1305 envelopes, and embeddable Axum + SQLite zero-knowledge relay."
  - "Published homeberry-hub: single-binary self-hosted household sync, live presence, and encrypted backup server with Docker, launchd, and systemd support."
  - "Archived the standalone homeberry-relay repository now that zero-knowledge mailbox sync and presence live directly inside homeberry-sync and homeberry-hub."
externalUrl: "https://github.com/homeberry-app/homeberry-hub"
---

Privacy claims matter most when independent engineers can audit both the cryptography and the server binary directly. `homeberry-sync` and `homeberry-hub` are now publicly available under dual MIT / Apache-2.0 licenses, superseding the earlier archived `homeberry-relay` prototype.
