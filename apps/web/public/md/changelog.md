---
title: "Changelog · M.F. Miller Supply Co."
description: "Published releases, open-source specifications, and studio milestones."
url: "https://mfmillersupplyco.com/changelog"
updated: "2026-12-18"
---

# Changelog

## Studio Preferences v1.3.0, Cookie-Free Field Notes Reactions & Public Status Page (2026.12.17 · 2026-12-17)

Published version 1.3.0 of our engineering preferences specification, shipped cookie-free D1-backed Field Notes reactions and reader controls, launched the public live uptime page at status.mfmillersupplyco.com, and consolidated public studio email onto hello@mfmillersupplyco.com.

- Published preferences.txt v1.3.0 with updated studio engineering invariants, WCAG 2.2 AA accessibility guardrails, and zero-tracker web defaults.
- Added cookie-free, Cloudflare D1-backed Field Notes emoji reactions (/api/reactions) with batched reaction count pills on the Field Notes index.
- Shipped a click-to-zoom image lightbox, centered bottom desktop reader controls dock, and Safari-style scroll-hide mobile navigation across Field Notes.
- Launched the public live uptime page at https://status.mfmillersupplyco.com and linked it directly from the studio footer.
- Consolidated public studio correspondence onto hello@mfmillersupplyco.com across the website, contact pipeline, and machine-readable manifests.

This release rounds out our public web platform and reading experience across [mfmillersupplyco.com](/). The studio engineering specification at [`/preferences.txt`](/preferences.txt) is now at `v1.3.0`, [Field Notes](/field-notes) supports stateless, cookie-free article reactions backed by Cloudflare D1 alongside a click-to-zoom lightbox and centered desktop reader dock, public infrastructure uptime is live at [status.mfmillersupplyco.com](https://status.mfmillersupplyco.com), and all public studio correspondence now routes through [`hello@mfmillersupplyco.com`](/contact).

---

## Homeberry Build 242: Encrypted iCloud Shared Sync, Optional Cloud Hub, Family Map & Native Hub Installers (Build 242 · 2026-12-08)

Shipped Build 242 across iPhone, iPad, and Mac—adding optional zero-knowledge Cloud Hub, end-to-end encrypted iCloud Shared Sync, Family Map background sharing & Co-Pilot, full-screen Connections graph, recurring Calendar links, native Hub installers, and a creator-only one-time Family Upgrade.

- Optional zero-knowledge Cloud Hub: Sign in with Apple and StoreKit 2 handle vault/member management for households without always-on home hardware, using the exact same on-device encryption keys.
- Multi-transport E2EE sync: Added optional end-to-end encrypted iCloud Sync (private spaces and CloudKit shared spaces encrypted on-device with the paired QR key) and encrypted .hbupdate Messages/AirDrop snapshots alongside Nearby Wi-Fi and Homeberry Hub.
- Family Map & Apple Maps Co-Pilot: Opt-in time-boxed or low-power background location sharing and route suggestions over a paired Hub or encrypted iCloud Shared Sync, with on-device Saved Places and Mac map mirroring.
- Connections graph, recurring Calendar links & Ask Homeberry: Full-screen interactive Connections graph across iPhone, iPad, and Mac, auto-advancing recurring event/birthday links, private on-device Ask Homeberry, AES-256-GCM .prismbackup parity, and child/guardian access policies.
- Native single-executable Homeberry Hub & creator-only pricing: One-line SHA-256-verified Hub installers for macOS (plus Menu Bar .dmg), Linux/Raspberry Pi (.deb), and Windows (PowerShell), in-app certificate-pinned Hub Dashboard, one-click homeberry-relay Away-from-Home Access, synced Hub pause, and a creator-only one-time Family Upgrade where personal use and invited members remain free.

Homeberry Build 242 expands local-first family coordination across iPhone, iPad, and Mac without retreating from zero-account defaults or on-device encryption. Personal workspaces, Private iCloud Sync, AES-256-GCM `.prismbackup` archives, and joining any shared space or Hub you are invited to remain free; only the household or Hub creator needs a one-time Family Upgrade (Apple Family Sharing eligible), while households that prefer not to maintain always-on home hardware can optionally pair zero-knowledge Homeberry Cloud Hub.

Every transport—Nearby Wi-Fi, optional end-to-end encrypted iCloud Sync (private and CloudKit shared spaces), encrypted `.hbupdate` snapshots, self-hosted native [homeberry-hub](/open-works/homeberry-hub) with one-click [homeberry-relay](/open-works/homeberry-relay) away-from-home tunneling, and optional Cloud Hub—converges through the same open-source Rust [homeberry-sync](/open-works/homeberry-sync) CRDT engine with keys that never leave household devices.

---

## GitHub Organization Consolidation, Sentinel 3D Digital Twin (v0.4.0) & Open Works Expansion (0.4.0 · 2026-12-08)

Consolidated M.F. Miller Supply Co.'s verified GitHub organizations (mfmiller-supply-co, homeberry-app, dispersion-app), updated Sentinel with its interactive 3D spatial digital twin (.stwin), and added Faro, Prism, Homeberry Relay, and Sentinel to Open Works.

- Consolidated and domain-verified three GitHub organizations: mfmiller-supply-co (studio, website, Sentinel, Faro, Prism), homeberry-app (sync, hub, blind TLS 1.3 relay, SHA-256 releases), and dispersion-app (dispersion-math, course-atlas-spec).
- Updated Sentinel's canonical dossier to v0.4.0, documenting its built-in Three.js PBR 3D spatial digital twin (.stwin), House X-Ray shutoff and circuit overlays, solar/shadow simulation, Wi-Fi heatmaps, and companion ecosystem.
- Expanded Open Works from 4 to 8 public repositories by adding Faro (Rust CDP browser debugging workbench), Prism (Tauri 2 keyboard-driven markdown vault reader), Homeberry Relay (PRLY0001 blind TLS 1.3 tunnel), and Sentinel (Apache-2.0).

All public repositories across M.F. Miller Supply Co. now live under three branded, domain-verified GitHub organizations (`mfmiller-supply-co`, `homeberry-app`, and `dispersion-app`). Alongside this consolidation, [Sentinel](/products/sentinel) has matured to `v0.4.0` with an integrated `.stwin` 3D spatial digital twin, and [Open Works](/open-works) now catalogs our full active public open-source portfolio including [faro](/open-works/faro), [prism](/open-works/prism), [homeberry-relay](/open-works/homeberry-relay), and [sentinel](/open-works/sentinel).

---

## Sentinel Open-Source Suite & Alder Ridge House Local Demo Sandbox (Apache-2.0) (0.4.1 · 2026-12-08)

Published sentinel-studio (native macOS GPUI + Metal PBR 3D digital twin studio and Swift 6 iOS SentinelCapture app) and sentinel-weather-station (parametric IEEE 802.3af PoE outdoor hardware) openly under Apache-2.0 alongside Sentinel Core's zero-PII Alder Ridge House local sandbox.

- Published mfmiller-supply-co/sentinel-studio under Apache-2.0, including the native macOS GPUI + Metal PBR twin studio, 18-tool sentinel-twin MCP server, headless Blender 4.1 pipeline, and Swift 6 SentinelCapture iOS app.
- Published mfmiller-supply-co/sentinel-weather-station under Apache-2.0 with parametric build123d CAD, KiCad schematic/PCB, 1:1 drilling templates, STEP/STL/GLB exports, 17-step manual, and automated OpenCascade B-Rep checks.
- Bundled the zero-PII Alder Ridge House .stwin v1.2.0 digital twin (4.6 MB, 5 floors, 17 rooms, 70 assets, 22 MEP runs, 4 seasonal events) as a self-contained local sandbox (SENTINEL_DEMO_MODE=1 / docker compose -f compose.demo.yaml up --build) with verified WebP captures across desktop, mobile PWA, macOS Studio, iOS, and PoE hardware.

All three repositories in the [Sentinel](/products/sentinel) household infrastructure stack—[sentinel](/open-works/sentinel), [sentinel-studio](/open-works/sentinel-studio), and [sentinel-weather-station](/open-works/sentinel-weather-station)—are now public under the **Apache-2.0 License**, anchored by the reproducible, zero-PII **Alder Ridge House** `.stwin` v1.2.0 reference home and local demo sandbox.

---

## Open-Sourced homeberry-sync and homeberry-hub (0.1.5 · 2026-11-30)

Published Homeberry's Rust E2EE CRDT sync workspace (homeberry-sync) and single-binary self-hosted household server (homeberry-hub) under dual MIT / Apache-2.0 licenses, alongside the active blind TLS 1.3 homeberry-relay.

- Published homeberry-sync: four-crate Rust 2024 workspace with yrs CRDT merging, HBSYNC01 ChaCha20-Poly1305 envelopes, and embeddable Axum + SQLite zero-knowledge mailbox sync.
- Published homeberry-hub: single-binary self-hosted household sync, live presence, and encrypted backup server.
- Moved zero-knowledge mailbox sync and live presence into homeberry-sync and homeberry-hub, while keeping homeberry-relay active as the stateless, open-source blind TLS 1.3 forwarding relay (PRLY0001) for one-click Away-from-Home Hub access or self-hosted relay deployments.

Privacy claims matter most when independent engineers can audit both the cryptography and the server binary directly. `homeberry-sync` and `homeberry-hub` are publicly available under dual MIT / Apache-2.0 licenses, consolidating zero-knowledge mailbox sync and live presence into the shared Rust CRDT workspace and Hub binary. Alongside them, [`homeberry-relay`](/open-works/homeberry-relay) remains actively maintained under MIT as the stateless blind TLS 1.3 forwarding relay enabling one-click Away-from-Home Hub access (or self-hosted relay deployments) without VPNs or router port forwarding.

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
