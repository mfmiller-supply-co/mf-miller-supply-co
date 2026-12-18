---
title: "Products · M.F. Miller Supply Co."
description: "Independent software built by M.F. Miller Supply Co.."
url: "https://mfmillersupplyco.com/products"
updated: "2026-12-18"
---

# Products

Independent software built by M.F. Miller Supply Co.. Each product keeps its own name, identity, and engineering model.

## Homeberry — A private workspace for family life.

- Status: `private-beta` — In active development and daily household use across iPhone, iPad, and Mac (Build 242) ahead of public release.
- Platforms: iPhone, iPad, Mac, Optional Self-Hosted Hub (macOS, Linux, Windows), Optional Zero-Knowledge Cloud Hub
- Licensing: Proprietary native Apple applications (free personal workspace, Private iCloud Sync, encrypted backups, and invited-member access; creator-only one-time Family Upgrade eligible for Apple Family Sharing; optional Cloud Hub subscription). Open-source sync/hub/relay stack published under github.com/homeberry-app: homeberry-sync (MIT OR Apache-2.0, including the MIT crates/homeberry-relay), homeberry-hub (MIT OR Apache-2.0), and SHA-256 verified binaries (homeberry-hub-releases).
- Dossier: https://mfmillersupplyco.com/products/homeberry
- Website: https://homeberry.app
- Repo (homeberry-sync (MIT / Apache-2.0)): https://github.com/homeberry-app/homeberry-sync
- Repo (homeberry-hub (MIT / Apache-2.0)): https://github.com/homeberry-app/homeberry-hub
- Repo (homeberry-relay (MIT · in homeberry-sync)): https://github.com/homeberry-app/homeberry-sync/tree/main/crates/homeberry-relay
- Repo (homeberry-hub-releases (SHA-256 Verified Binaries)): https://github.com/homeberry-app/homeberry-hub-releases

An offline-first, native Apple workspace for household planning, shared family pages, Family Map, documents, and everyday coordination—with local SQLite ownership by default, optional end-to-end encrypted iCloud Sync, self-hosted Homeberry Hub, or optional zero-knowledge Cloud Hub.

## Dispersion — An intelligent golf companion for every round.

- Status: `active-development` — In active native iOS, iPadOS, watchOS, and Rust core development; foundational math and course atlas specifications are open source.
- Platforms: iPhone, iPad, Apple Watch, Open Specifications
- Licensing: Proprietary iOS/watchOS application and compiled tactical core; dispersion-math and course-atlas-spec are published under the MIT License.
- Dossier: https://mfmillersupplyco.com/products/dispersion
- Website: https://dispersion.mfmillersupplyco.com
- Repo (dispersion-math (MIT)): https://github.com/dispersion-app/dispersion-math
- Repo (course-atlas-spec (MIT)): https://github.com/dispersion-app/course-atlas-spec

An open, probability-first golf companion combining straightforward on-course GPS yardages and scoring with bivariate shot analytics, tactical aim optimization, and an open course atlas.

## Sentinel — Your home. Your infrastructure.

- Status: `published` — All three repositories—Sentinel Core (v0.4.0), Sentinel Studio + SentinelCapture iOS, and Sentinel PoE Weather Station—are public under Apache-2.0. Try Sentinel locally with zero hardware using the built-in Alder Ridge House sandbox (SENTINEL_DEMO_MODE=1 or docker compose -f compose.demo.yaml up --build).
- Platforms: Self-Hosted Linux / macOS / Docker Binary, Installable PWA (iPhone, iPad, Desktop, Wall Tablet), Native macOS Studio (GPUI + Metal PBR), iPhone Pro Companion (Swift 6 · RoomPlan / LiDAR), Open-Hardware IEEE 802.3af PoE Weather Station, Apple HomeKit Bridge, CLI, OpenAPI 3.1 & MCP
- Licensing: Full three-repository ecosystem published openly under the Apache-2.0 License: mfmiller-supply-co/sentinel (control plane, v0.4.0), mfmiller-supply-co/sentinel-studio (macOS Metal PBR studio + Swift 6 iOS capture app), and mfmiller-supply-co/sentinel-weather-station (open-hardware PoE CAD/KiCad package).
- Dossier: https://mfmillersupplyco.com/products/sentinel
- Repo (mfmiller-supply-co/sentinel (Apache-2.0 · v0.4.0)): https://github.com/mfmiller-supply-co/sentinel
- Repo (mfmiller-supply-co/sentinel-studio (Apache-2.0)): https://github.com/mfmiller-supply-co/sentinel-studio
- Repo (mfmiller-supply-co/sentinel-weather-station (Apache-2.0)): https://github.com/mfmiller-supply-co/sentinel-weather-station

An open-source Apache-2.0 household infrastructure suite—combining a single-binary Rust and React 19 PWA control plane, an interactive 3D spatial digital twin (.stwin v1.2.0) with MEP systems and Service Pages, a House Operations Registry with interactive SPAN breaker panels, deterministic Flow Studio automations, live community skins, a native macOS Metal PBR authoring studio with Swift 6 iOS LiDAR capture, and open-hardware PoE weather telemetry.
