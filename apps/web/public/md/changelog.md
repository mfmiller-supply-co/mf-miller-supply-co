---
title: "Changelog · M.F. Miller Supply Co."
description: "Published releases, open-source specifications, and studio milestones."
url: "https://mfmillersupplyco.com/changelog"
updated: "2026-12-01"
---

# Changelog

## Open-Sourced homeberry-sync and homeberry-hub (0.1.5 · 2026-11-30)

Published Homeberry's Rust E2EE CRDT sync workspace (homeberry-sync) and single-binary self-hosted household server (homeberry-hub) under dual MIT / Apache-2.0 licenses, superseding the archived homeberry-relay.

- Published homeberry-sync: four-crate Rust 2024 workspace with yrs CRDT merging, HBSYNC01 ChaCha20-Poly1305 envelopes, and embeddable Axum + SQLite zero-knowledge relay.
- Published homeberry-hub: single-binary self-hosted household sync, live presence, and encrypted backup server with Docker, launchd, and systemd support.
- Archived the standalone homeberry-relay repository now that zero-knowledge mailbox sync and presence live directly inside homeberry-sync and homeberry-hub.

Privacy claims matter most when independent engineers can audit both the cryptography and the server binary directly. `homeberry-sync` and `homeberry-hub` are now publicly available under dual MIT / Apache-2.0 licenses, superseding the earlier archived `homeberry-relay` prototype.

---

## M.F. Miller Supply Co. Studio Foundation & Interactive Lab (0.1.0 · 2026-11-30)

Initial public foundation for M.F. Miller Supply Co., uniting product records, Open Works, Field Notes, a canonical command architecture, and the Rust/WASM Shot Dispersion Explorer.

- Published canonical studio registry covering Homeberry, Dispersion, and Sentinel.
- Launched the Rust/WASM Shot Dispersion Explorer running composite 2D Gauss-Legendre polygon integration inside a Web Worker.
- Established deterministic content validation, local search indexing, RSS/Atom feeds, and machine-readable public manifests.

The initial public web foundation of M.F. Miller Supply Co. is structured for static export on Cloudflare Pages with zero runtime servers or tracking scripts, while providing genuine desktop-caliber interaction through a canonical command registry and compiled Rust/WASM demonstrations.

---

## Published dispersion-math and course-atlas-spec (MIT) (2.0.0-spec · 2026-11-26)

Released Dispersion's foundational bivariate Gaussian probability library and versioned Open Course Atlas + BLE grip sensor specifications under the MIT License.

- Published zero-dependency Swift and TypeScript probability implementations with cross-runtime numerical parity vectors.
- Published Open Course Atlas Bundle Schema v2 and Incremental Patch Schema v2 with ULID feature identities and provenance.
- Published BLE Club Grip Sensor Protocol v1 (Service UUID D15P0001) for open DIY club tags.

Core mathematical models and open golf course data formats should be inspectable by players, researchers, and independent builders alike. Both repositories are available under MIT.
