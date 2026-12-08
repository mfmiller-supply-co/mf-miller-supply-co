---
title: "Sentinel — Your home. Your infrastructure."
description: "An open-source Apache-2.0 household infrastructure suite—combining a single-binary Rust and React 19 PWA control plane, an interactive 3D spatial digital twin (.stwin v1.2.0) with MEP systems and Service Pages, a House Operations Registry with interactive SPAN breaker panels, deterministic Flow Studio automations, live community skins, a native macOS Metal PBR authoring studio with Swift 6 iOS LiDAR capture, and open-hardware PoE weather telemetry."
url: "https://mfmillersupplyco.com/products/sentinel"
updated: "2026-12-08"
---

# Sentinel

> Your home. Your infrastructure.

An open-source Apache-2.0 household infrastructure suite—combining a single-binary Rust and React 19 PWA control plane, an interactive 3D spatial digital twin (.stwin v1.2.0) with MEP systems and Service Pages, a House Operations Registry with interactive SPAN breaker panels, deterministic Flow Studio automations, live community skins, a native macOS Metal PBR authoring studio with Swift 6 iOS LiDAR capture, and open-hardware PoE weather telemetry.

## Specifications
- **Status:** published — All three repositories—Sentinel Core (v0.4.0), Sentinel Studio + SentinelCapture iOS, and Sentinel PoE Weather Station—are public under Apache-2.0. Try Sentinel locally with zero hardware using the built-in Alder Ridge House sandbox (SENTINEL_DEMO_MODE=1 or docker compose -f compose.demo.yaml up --build).
- **Platforms:** Self-Hosted Linux / macOS / Docker Binary · Installable PWA (iPhone, iPad, Desktop, Wall Tablet) · Native macOS Studio (GPUI + Metal PBR) · iPhone Pro Companion (Swift 6 · RoomPlan / LiDAR) · Open-Hardware IEEE 802.3af PoE Weather Station · Apple HomeKit Bridge, CLI, OpenAPI 3.1 & MCP
- **Licensing:** Full three-repository ecosystem published openly under the Apache-2.0 License: mfmiller-supply-co/sentinel (control plane, v0.4.0), mfmiller-supply-co/sentinel-studio (macOS Metal PBR studio + Swift 6 iOS capture app), and mfmiller-supply-co/sentinel-weather-station (open-hardware PoE CAD/KiCad package).

- **Documentation:** https://github.com/mfmiller-supply-co/sentinel/blob/main/demo/README.md

### Public Repositories
- mfmiller-supply-co/sentinel (Apache-2.0 · v0.4.0): https://github.com/mfmiller-supply-co/sentinel
- mfmiller-supply-co/sentinel-studio (Apache-2.0): https://github.com/mfmiller-supply-co/sentinel-studio
- mfmiller-supply-co/sentinel-weather-station (Apache-2.0): https://github.com/mfmiller-supply-co/sentinel-weather-station

## Problem
Modern connected homes scatter lighting, climate, security cameras, network telemetry, appliance manuals, and automations across a dozen vendor clouds that break when servers go down or policies change—while offering flat lists of toggles detached from the physical rooms and utility runs they control.

## Audience
Self-hosters, builders, and households who want one fast, local-first control plane for their physical home—unifying spatial 3D visibility, smart-home devices, security cameras, Apple HomeKit bridging, automations, outdoor weather telemetry, and house records without mandatory vendor clouds.

## Engineering
Single-binary Rust workspace (Edition 2024, bundled SQLite WAL via Diesel, ChaCha20-Poly1305 encrypted local credentials, pure-Rust HomeKit HAP-IP bridge, zero-transcode fMP4 camera hub + RTP doorbell talkback) paired with an embedded React 19 PWA + Three.js PBR .stwin v1.2.0 digital twin (4.6 MB Alder Ridge House bundle with 5 floors, 17 rooms, 70 assets, 22 MEP runs, and 4 seasonal events), native macOS GPUI + Metal PBR studio, Swift 6 iOS LiDAR capture app, and parametric build123d + KiCad PoE hardware—all published under Apache-2.0.

## Capabilities
- **Interactive 3D Digital Twin (.stwin v1.2.0) & Service Pages:** Explore your home in a browser-native Three.js PBR 3D twin—floor isolation (Site, Frame, 1st Floor, 2nd Floor, Ext), live Wi-Fi 7 and camera overlays, 3D MEP conduit runs with clickable Equipment Service Page drawers, outage and water-shutoff blast-radius simulation, astronomical sun/weather, and timed seasonal event playback with clip recording.
- **House Operations Registry & Interactive SPAN Breaker Panel:** Relational equipment registry spanning Electrical, HVAC, Water, Septic, and Network infrastructure—featuring an interactive two-pole SPAN 200A breaker panel directory (32/32 spaces mapped with live draw and load-shedding priorities), full-text indexed PDF manuals, and scheduled household maintenance logs.
- **Deterministic Flow Studio & Natural-Language Automations:** Build reliable local automations via plain-English compilation or visual Flow Studio—supporting offline NOAA sunrise/sunset windows, SPAN grid-outage load shedding, Moen Flo leak shutoff rules, dry-run testing, cooldowns, and loop prevention without cloud round-trips.
- **Live Cameras, Doorbells & Pure-Rust Apple HomeKit Bridge:** Shared per-camera fMP4 live hub (-c:v copy H.264 + AAC over WebSocket) with dual-lens UniFi Protect doorbells, timeline scrubbing, MP4 clips, OLED messages, Neural TTS, and live HTTPS two-way RTP talkback—plus local Hue, LIFX, cloud-free Ecobee HAP-IP, UniFi Network, and a pure-Rust Apple HomeKit HAP-IP bridge.
- **Live Full-Layout Skins, Installable PWA & Canonical Command Bus:** Switch entire layouts and chrome on the fly across six Winamp-style skins (including Sentinel Studio and Winamp Classic 2.9) plus a zero-code Skin Studio, install as a 390×844 mobile PWA with bottom dock and Face ID passkeys, and drive the web UI, OpenAPI 3.1 REST API, WebSocket bus, CLI, and MCP server from one canonical typed Command Bus.
- **Native macOS Metal PBR Studio, Swift 6 iOS Capture & PoE Hardware:** Author .stwin v1.2.0 bundles in Sentinel Studio (GPUI + Metal PBR, 18-tool sentinel-twin MCP server, headless Blender 4.1 pipeline), scan rooms and yards on iPhone Pro with SentinelCapture (Swift 6, RoomPlan, RealityKit, VisionKit), and feed local Ethernet environmental telemetry from the open-hardware IEEE 802.3af PoE Weather Station.

---

## Three Public Repositories, One Local-First Stack

Sentinel started as real, single-binary software built to run an actual home reliably without mandatory vendor clouds. Today the complete three-part stack is public under the **Apache-2.0 License**:

1. **[sentinel](/open-works/sentinel)** ([mfmiller-supply-co/sentinel](https://github.com/mfmiller-supply-co/sentinel)) — The self-hosted single-binary Rust + React 19 PWA control plane (`v0.4.0`), combining an interactive Three.js PBR `.stwin` v1.2.0 digital twin viewer with MEP systems and Equipment Service Pages, zero-transcode camera/doorbell NVR, local Hue/Ecobee HAP-IP/UniFi control, a pure-Rust Apple HomeKit bridge, House Operations Registry (SPAN breaker panel + maintenance log), deterministic Flow Studio automations, live full-layout skins, CLI, OpenAPI 3.1 REST API, and MCP server.
2. **[sentinel-studio](/open-works/sentinel-studio)** ([mfmiller-supply-co/sentinel-studio](https://github.com/mfmiller-supply-co/sentinel-studio)) — The native macOS **GPUI + wgpu Metal PBR** digital twin authoring suite, declarative AI rigging CLI and 18-tool `sentinel-twin` MCP server, headless Blender 4.1 parametric twin pipeline, 3D outage and water-shutoff graph simulations, and the native **Swift 6** iOS LiDAR / RoomPlan / VisionKit companion app (`SentinelCapture`).
3. **[sentinel-weather-station](/open-works/sentinel-weather-station)** ([mfmiller-supply-co/sentinel-weather-station](https://github.com/mfmiller-supply-co/sentinel-weather-station)) — The open-hardware modular **IEEE 802.3af PoE** outdoor weather station engineered for Pennsylvania four-season operation: parametric `build123d` CAD, KiCad schematic and carrier PCB, true 1:1 printable drilling templates, BOM, STEP/STL/GLB exports, a 17-step illustrated assembly manual, and automated OpenCascade B-Rep clearance tests.

## Try the Local Sandbox: Alder Ridge House (`.stwin` v1.2.0)

We do not run a hosted cloud demo for Sentinel—it is local-first software meant to run on your own machine. Instead, the public repository ships with a self-contained, zero-PII local sandbox featuring **Alder Ridge House**, a fictional Pacific Northwest residence authored in Sentinel Studio and bundled as a verified **`.stwin` v1.2.0** archive (`4.6 MB`, 5 floors, 17 rooms, 70 clickable equipment assets, 22 3D MEP wire routes, and 4 animated seasonal events).

Boot the full control plane locally in one command—complete with simulated lights, climate, UniFi network telemetry, a 32-space SPAN 200A breaker panel, 4 active Flow Studio rules, skins, and the interactive 3D digital twin:

```sh
git clone https://github.com/mfmiller-supply-co/sentinel.git
cd sentinel
docker compose -f compose.demo.yaml up --build
```

Or run the compiled Rust binary directly with `SENTINEL_DEMO_MODE=1`. Full local sandbox instructions live in [`demo/README.md`](https://github.com/mfmiller-supply-co/sentinel/blob/main/demo/README.md).

## Architectural Patterns Carried Across the Studio

Several foundational patterns used throughout M.F. Miller Supply Co. originated directly in Sentinel:

1. **Inward-only domain boundaries:** Core models, capabilities, commands, and events remain independent of database drivers, HTTP frameworks, and vendor SDKs.
2. **One canonical command bus:** Navigation, shortcuts, command palettes, OpenAPI 3.1 REST endpoints, WebSocket streams, CLI commands, and MCP agent interfaces invoke the same typed command registry rather than duplicating logic across surfaces.
3. **Single-binary operational restraint:** Bundled SQLite in WAL mode, embedded migrations, and zero mandatory external services keep self-hosting calm and predictable on Docker, Linux/Proxmox, or macOS.
4. **Honest privacy & provenance boundaries:** Device credentials stay encrypted at rest with ChaCha20-Poly1305 inside your own LAN, and every spatial asset tracks explicit provenance (`measured`, `documented`, `inferred`, or `unknown`).
