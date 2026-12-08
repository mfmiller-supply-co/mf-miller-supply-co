---
title: "Sentinel — Your home. Your infrastructure."
description: "A self-hosted, single-binary Rust and React household control plane—unifying local smart-home control, zero-transcode security cameras and doorbell intercoms, Apple HomeKit bridging, Winamp-style full-layout skins, a house operations registry, and a canonical command bus."
url: "https://mfmillersupplyco.com/products/sentinel"
updated: "2026-12-08"
---

# Sentinel

> Your home. Your infrastructure.

A self-hosted, single-binary Rust and React household control plane—unifying local smart-home control, zero-transcode security cameras and doorbell intercoms, Apple HomeKit bridging, Winamp-style full-layout skins, a house operations registry, and a canonical command bus.

## Specifications

- **Status:** published — Open-source v0.1.0 release published under Apache-2.0. Self-hostable as a single Rust binary via Docker, Linux/Proxmox, or macOS.
- **Platforms:** Self-Hosted Linux / macOS / Docker Binary · Installable PWA (iPhone, iPad, Desktop, Wall Tablet) · Apple HomeKit Bridge (HAP-IP) · CLI, REST API & MCP
- **Licensing:** Open source under the Apache-2.0 License (v0.1.0). Self-hosted on your own LAN with ChaCha20-Poly1305 encrypted secrets and zero mandatory vendor clouds.

- **Documentation:** https://github.com/mfmiller-supply-co/sentinel/blob/main/docs/getting-started.md

### Public Repositories

- mfmiller-supply-co/sentinel (Apache-2.0 · v0.1.0): https://github.com/mfmiller-supply-co/sentinel

## Problem

Modern connected homes scatter lighting, climate, security cameras, network telemetry, appliance manuals, and automations across a dozen vendor clouds that break when servers go down or policies change.

## Audience

Self-hosters, builders, and households who want one fast, local-first control plane for smart-home devices, security cameras, Apple HomeKit bridging, automations, and house documentation—without mandatory vendor clouds.

## Engineering

Single-binary Rust workspace (Edition 2024, bundled SQLite WAL via Diesel, ChaCha20-Poly1305 encrypted secrets, pure-Rust HomeKit HAP-IP bridge, zero-transcode fMP4 camera hub + RTP doorbell talkback) paired with a React 19 + TanStack + VoidZero web interface and a canonical Command & Query Bus driving HTTP, WebSocket, CLI, and MCP adapters.

## Capabilities

- **Live Cameras & Full-Featured Doorbells:** Shared per-camera fMP4 live hub (-c:v copy H.264 + AAC over WebSocket) with dual-lens UniFi Protect doorbells, timeline scrubbing, MP4 clips, OLED LCD screen messages, Neural TTS, and live HTTPS two-way RTP microphone talkback.
- **Local Smart-Home Control & Apple HomeKit Bridge:** Controls Philips Hue (local CLIP v2), cloud-free Ecobee thermostats over HomeKit HAP-IP, UniFi Network Wi-Fi presence and Guest Wi-Fi QR Pass, and appliances—while a pure-Rust HAP-IP bridge publishes non-native devices directly into Apple Home.
- **Winamp-Style Full-Layout Skins & Installable PWA:** Switch across six full-layout skins (including Sentinel Studio, Winamp Classic 2.9, Command Deck HUD, and Field Instrument OP-1), customize with the zero-code Skin Studio, and run as an installable PWA with Face ID passkeys and an iPad Wall-Tablet View.
- **House Operations Registry:** Relational equipment registry across Electrical, HVAC, Water, Septic, and Network systems—linking assets, two-pole panel circuit directories, full-text indexed PDF manuals, maintenance history, and lossless repeatable ZIP/JSON imports.
- **Deterministic Automations & Offline Solar Windows:** One-tap smart-home recipes, per-device iOS-style timers, and a visual Flow Studio with dry-run testing, cooldowns, loop prevention, and built-in offline NOAA sunrise/sunset calculations.
- **Canonical Command Bus, CLI & MCP Server:** Every state mutation and operational read routes through one typed application bus—driving the web dashboard, OpenAPI 3.1 REST API, real-time WebSocket event bus, operational CLI, and scoped stdio/Streamable HTTP MCP server.

---

## Open-Source Household Infrastructure

Sentinel started as real, single-binary software built to run an actual home reliably without mandatory vendor clouds—and is now published as open source under the **Apache-2.0 License** ([v0.1.0 on GitHub](https://github.com/mfmiller-supply-co/sentinel)).

When software runs a household every day, architectural shortcuts reveal themselves quickly. Cloud polling adds latency and failure modes; fragile multi-container stacks turn simple updates into weekend chores; ad-hoc UI handlers drift out of sync with automations and APIs. Sentinel packs the entire Rust control plane and embedded React 19 SPA into one self-hosted binary backed by bundled SQLite in WAL mode.

## Architectural Patterns Carried Across the Studio

Several foundational patterns used throughout M.F. Miller Supply Co. originated directly in Sentinel:

1. **Inward-only domain boundaries:** Core models, capabilities, commands, and events remain independent of database drivers, HTTP frameworks, and vendor SDKs.
2. **One canonical command bus:** Navigation, shortcuts, command palettes, REST APIs, CLI commands, and MCP agent interfaces invoke the same typed command registry rather than duplicating logic across surfaces.
3. **Single-binary operational restraint:** Bundled SQLite in WAL mode, embedded migrations, and zero mandatory external services keep self-hosting calm and predictable on Docker, Linux/Proxmox, or macOS.
4. **Honest privacy boundaries:** Device credentials are encrypted at rest with ChaCha20-Poly1305 and stay strictly inside your own LAN.
