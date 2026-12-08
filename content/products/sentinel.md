---
id: "sentinel"
slug: "sentinel"
name: "Sentinel"
tagline: "Your home. Your infrastructure."
description: "A self-hosted, single-binary Rust and React 19 household control plane—combining an interactive 3D spatial digital twin (.stwin), zero-transcode security cameras and doorbell intercoms, local smart-home control, Apple HomeKit bridging, a house operations registry, full-layout skins, and one canonical command bus."
category: "connected-home"
lifecycleStatus: "published"
lifecycleNote: "Open-source core published under Apache-2.0 (v0.4.0). Self-hostable as a single Rust binary via Docker, Linux/Proxmox, or macOS, with optional companion spatial authoring and PoE weather tooling."
status: "published"
featuredOrder: 3
accentTheme: "sentinel"
platforms:
  - "Self-Hosted Linux / macOS / Docker Binary"
  - "Installable PWA (iPhone, iPad, Desktop, Wall Tablet)"
  - "Interactive 3D Digital Twin (.stwin)"
  - "Apple HomeKit Bridge (HAP-IP)"
  - "CLI, OpenAPI 3.1 REST, WebSocket & MCP"
audience: "Self-hosters, builders, and households who want one fast, local-first control plane for their physical home—unifying spatial 3D visibility, smart-home devices, security cameras, Apple HomeKit bridging, automations, and house records without mandatory vendor clouds."
problemStatement: "Modern connected homes scatter lighting, climate, security cameras, network telemetry, appliance manuals, and automations across a dozen vendor clouds that break when servers go down or policies change—while offering flat lists of toggles detached from the physical rooms and systems they control."
engineeringSummary: "Single-binary Rust workspace (Edition 2024, bundled SQLite WAL via Diesel, ChaCha20-Poly1305 encrypted local credentials, pure-Rust HomeKit HAP-IP bridge, zero-transcode fMP4 camera hub + RTP doorbell talkback) paired with an embedded React 19 + Three.js PBR 3D Digital Twin interface and one canonical typed Command Bus driving UI, OpenAPI 3.1 REST, WebSocket events, CLI, and MCP."
documentationUrl: "https://github.com/mfmiller-supply-co/sentinel/blob/main/docs/getting-started.md"
publicRepositories:
  - label: "mfmiller-supply-co/sentinel (Apache-2.0 · v0.4.0)"
    url: "https://github.com/mfmiller-supply-co/sentinel"
    kind: "repository"
features:
  - title: "Interactive 3D Spatial Digital Twin (.stwin)"
    summary: "Full interactive 3D house and property twin built directly into Sentinel—navigable rooms, floorplans, structural and utility overlays (including House X-Ray shutoffs and circuit tracing), live smart-home device state mapped onto physical spaces, dynamic 4-season exterior environments, solar/shadow simulation, Wi-Fi coverage heatmaps, and timed 3D seasonal event playback."
  - title: "Live Cameras & Full-Featured Doorbells"
    summary: "Shared per-camera fMP4 live hub (-c:v copy H.264 + AAC over WebSocket) with dual-lens UniFi Protect doorbells, timeline scrubbing, MP4 clips, OLED LCD screen messages, Neural TTS, and live HTTPS two-way RTP microphone talkback."
  - title: "Local Smart-Home Control & Apple HomeKit Bridge"
    summary: "Controls Philips Hue (local CLIP v2 HTTPS + SSE), LIFX LAN, cloud-free Ecobee thermostats over HomeKit HAP-IP, UniFi Network Wi-Fi presence and Guest Wi-Fi QR Pass, and appliances—while a pure-Rust HAP-IP bridge publishes non-native devices directly into Apple Home."
  - title: "House Operations Registry & Deterministic Automations"
    summary: "Relational equipment registry across Electrical, HVAC, Water, Septic, and Network systems—linking assets, interactive two-pole breaker panel directories, full-text indexed PDF manuals, and maintenance logs alongside visual Flow Studio automations with offline NOAA sunrise/sunset windows, dry-run testing, cooldowns, and loop prevention."
  - title: "Full-Layout Skins, Installable PWA & Canonical Command Bus"
    summary: "Switch across six Winamp-style full-layout skins plus a zero-code Skin Studio, install as a PWA with Face ID passkeys and Wall-Tablet View, and route every state mutation and query through one canonical Command Bus driving the web UI, OpenAPI 3.1 REST API, WebSocket event bus, CLI, and MCP server."
  - title: "Portable .stwin Companion Ecosystem"
    summary: "Designed around portable .stwin spatial bundles that pair cleanly with native macOS Metal PBR twin-authoring and iOS LiDAR/blueprint capture tooling, alongside modular PoE outdoor weather hardware—while keeping the core self-hosted control plane open."
assetSlots:
  - id: "sentinel-architecture-plate"
    caption: "Canonical command bus, single-binary Rust runtime, 3D spatial twin (.stwin), and local LAN adapter architecture."
    kind: "architecture-diagram"
    status: "implemented-diagram"
relatedArticles:
  - "zero-transcode-cameras-and-hap-ip-in-one-binary"
  - "canonical-commands-as-application-architecture"
relatedExperiments: []
relatedOpenWorks:
  - "sentinel"
licensing: "Open-source core under the Apache-2.0 License (v0.4.0) at github.com/mfmiller-supply-co/sentinel; companion native macOS/iOS spatial authoring tooling and modular PoE weather hardware are developed alongside the open .stwin bundle format."
lastVerifiedAt: "2026-12-08"
---

## Open-Source Household Infrastructure

Sentinel started as real, single-binary software built to run an actual home reliably without mandatory vendor clouds—and its core control plane is published as open source under the **Apache-2.0 License** ([mfmiller-supply-co/sentinel on GitHub](https://github.com/mfmiller-supply-co/sentinel), also cataloged under [Open Works](/open-works/sentinel)).

When software runs a household every day, architectural shortcuts reveal themselves quickly. Cloud polling adds latency and failure modes; fragile multi-container stacks turn simple updates into weekend chores; ad-hoc UI handlers drift out of sync with automations and APIs. Sentinel packs the Rust control plane and embedded React 19 SPA into one self-hosted binary backed by bundled SQLite in WAL mode, with local credentials encrypted at rest using ChaCha20-Poly1305.

## Spatial Digital Twin & Companion Ecosystem

Flat lists of device toggles lose context once a house has dozens of lights, sensors, circuits, shutoff valves, and cameras. Sentinel embeds an interactive Three.js PBR **3D Spatial Digital Twin** built around portable `.stwin` bundles:

- **Live physical context:** Navigate rooms, isolate floors, inspect structural and utility overlays, trace electrical circuits and emergency shutoffs, and see real-time lighting, climate, presence, and Wi-Fi coverage heatmaps mapped onto the spaces they belong to.
- **Environment & playback:** Dynamic 4-season exteriors, astronomical solar and shadow simulation, and timed 3D seasonal and camera event playback run directly in the browser without external map or cloud rendering services.
- **Companion authoring & hardware:** Alongside the open-source Sentinel server, we build native macOS Metal PBR twin-authoring and iOS LiDAR/blueprint capture tooling that export portable `.stwin` bundles, plus modular PoE outdoor weather hardware that feeds local environmental data directly over LAN.

## Architectural Patterns Carried Across the Studio

Several foundational patterns used throughout M.F. Miller Supply Co. originated directly in Sentinel:

1. **Inward-only domain boundaries:** Core models, capabilities, commands, and events remain independent of database drivers, HTTP frameworks, and vendor SDKs.
2. **One canonical command bus:** Navigation, shortcuts, command palettes, OpenAPI 3.1 REST endpoints, WebSocket streams, CLI commands, and MCP agent interfaces invoke the same typed command registry rather than duplicating logic across surfaces.
3. **Single-binary operational restraint:** Bundled SQLite in WAL mode, embedded migrations, and zero mandatory external services keep self-hosting calm and predictable on Docker, Linux/Proxmox, or macOS.
4. **Honest privacy boundaries:** Device credentials are encrypted at rest with ChaCha20-Poly1305 and stay strictly inside your own LAN.
