---
id: "sentinel"
slug: "sentinel"
name: "sentinel"
summary: "Open-source single-binary Rust + React 19 PWA self-hosted household control plane (Apache-2.0, v0.4.0)—featuring an interactive 3D spatial digital twin (.stwin v1.2.0) with MEP systems and Service Pages, House Operations Registry with interactive SPAN breaker panel, zero-transcode camera hub, pure-Rust Apple HomeKit HAP-IP bridge, Flow Studio automations, live skins, CLI, OpenAPI REST, MCP server, and a self-contained Alder Ridge House local demo sandbox."
kind: "tool"
status: "published"
lifecycleStatus: "published"
license: "Apache-2.0"
languages:
  - "Rust"
  - "TypeScript"
repositoryUrl: "https://github.com/mfmiller-supply-co/sentinel"
documentationUrl: "https://github.com/mfmiller-supply-co/sentinel/blob/main/demo/README.md"
parentProduct: "sentinel"
relatedExperiments: []
relatedArticles:
  - "zero-transcode-cameras-and-hap-ip-in-one-binary"
  - "canonical-commands-as-application-architecture"
highlights:
  - "Single Rust Edition 2024 binary embedding a React 19 PWA + Three.js PBR web interface, backed by bundled SQLite in WAL mode and ChaCha20-Poly1305 encrypted local credentials."
  - "Interactive 3D Spatial Digital Twin (.stwin v1.2.0) with floor isolation, live Wi-Fi 7 & camera overlays, 3D MEP conduit runs with Equipment Service Page drawers, House X-Ray mode, and timed seasonal event playback."
  - "House Operations Registry with interactive two-pole SPAN 200A breaker panel (32/32 spaces mapped), maintenance schedules, plain-English Flow Studio automations (offline NOAA solar windows), and six live full-layout skins including Winamp Classic 2.9."
  - "Ships with a zero-PII local sandbox (SENTINEL_DEMO_MODE=1 or docker compose -f compose.demo.yaml up --build) loading the 4.6 MB Alder Ridge House .stwin bundle (5 floors, 17 rooms, 70 assets, 22 MEP runs, 4 seasonal events)."
visuals:
  - src: "/products/sentinel/core-dashboard.webp"
    alt: "Sentinel desktop control plane overview for Alder Ridge House showing weather, climate, lighting, cameras, UniFi network telemetry, automations, briefing, and maintenance"
    caption: "Control Plane Overview (Sentinel Studio skin): live household telemetry, UniFi network, daily briefing, and maintenance."
    width: 1600
    height: 1000
  - src: "/products/sentinel/core-twin-exterior.webp"
    alt: "Sentinel 3D House daytime exterior of Alder Ridge House with floor isolation bar, Wi-Fi 7 coverage shells, room labels, and camera presets"
    caption: "3D Digital Twin (.stwin v1.2.0): daytime exterior with floor isolation, Wi-Fi 7 coverage shells, and solar array."
    width: 1600
    height: 1000
  - src: "/products/sentinel/core-circuits-panel.webp"
    alt: "Sentinel interactive SPAN 200A Smart Main Electrical Panel showing 32 of 32 mapped breaker spaces and live draw"
    caption: "House Operations Registry: interactive SPAN 200A breaker panel with 32/32 spaces mapped and load-shedding priorities."
    width: 1600
    height: 1000
  - src: "/products/sentinel/core-flow-studio.webp"
    alt: "Sentinel Flow Studio workspace showing plain-English automation compiler and four active Alder Ridge flows"
    caption: "Deterministic Flow Studio: plain-English rule compiler with dry-run preview and active household flows."
    width: 1600
    height: 1000
lastVerifiedAt: "2026-12-08"
---

## Self-Hosted Household Infrastructure in One Binary

**Sentinel** is M.F. Miller Supply Co.'s open-source household control plane (also featured in full under [Products](/products/sentinel)). It compiles a multi-crate Rust 2024 backend and an embedded React 19 + Three.js PWA into a single self-hosted binary backed by bundled SQLite in WAL mode—requiring zero external databases and zero mandatory vendor clouds.

It pairs directly with two companion Apache-2.0 repositories: [sentinel-studio](/open-works/sentinel-studio) (native macOS Metal PBR 3D digital twin authoring suite and Swift 6 iOS LiDAR capture companion) and [sentinel-weather-station](/open-works/sentinel-weather-station) (open-hardware IEEE 802.3af PoE outdoor weather station).

## Workspace Architecture

- **`crates/core` & `crates/application`:** Inward-only domain model, canonical typed Command Bus, scoped auth, lossless House importer, and PDF manual indexing.
- **`crates/storage`:** Diesel + bundled SQLite WAL with ChaCha20-Poly1305 encrypted local device credentials.
- **`crates/integrations`, `crates/integration-protect` & `crates/homekit`:** Local Philips Hue (CLIP v2), LIFX LAN, cloud-free Ecobee HAP-IP, UniFi Network/Protect (zero-transcode fMP4 camera hub, clips, OLED, RTP doorbell talkback), and a pure-Rust Apple HomeKit HAP-IP bridge.
- **`crates/automation`, `crates/api`, `crates/cli` & `crates/mcp`:** Deterministic rule engine with offline NOAA sunrise/sunset calculations, Axum HTTP/WebSocket/SSE server, operational CLI, and scoped stdio/Streamable HTTP MCP server.
- **`dashboard/`:** Embedded React 19 PWA with the Three.js PBR 3D Spatial Digital Twin (`.stwin` v1.2.0), Equipment Service Pages, House X-Ray Mode, interactive two-pole SPAN breaker panel, Flow Studio, and six live full-layout skins.

## Try Locally with the Alder Ridge House Sandbox

No hardware or vendor accounts are required to evaluate Sentinel. Launch the self-contained zero-PII **Alder Ridge House** sandbox (`4.6 MB` `.stwin` v1.2.0 bundle, 5 floors, 17 rooms, 70 clickable assets, 22 3D MEP wire routes, 4 seasonal events) locally:

```sh
git clone https://github.com/mfmiller-supply-co/sentinel.git
cd sentinel
docker compose -f compose.demo.yaml up --build
```

Or run directly with `SENTINEL_DEMO_MODE=1`. See [`demo/README.md`](https://github.com/mfmiller-supply-co/sentinel/blob/main/demo/README.md) for sandbox details and [`docs/getting-started.md`](https://github.com/mfmiller-supply-co/sentinel/blob/main/docs/getting-started.md) for production self-hosting on Docker, Linux/Proxmox, macOS, Tailscale Serve HTTPS, and iPhone PWA installation.
