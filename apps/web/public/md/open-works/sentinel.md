---
title: "sentinel · Open Works"
description: "Open-source single-binary Rust + React 19 PWA self-hosted household control plane (Apache-2.0, v0.4.0)—featuring an interactive 3D spatial digital twin (.stwin v1.2.0) with MEP systems and Service Pages, House Operations Registry with interactive SPAN breaker panel, zero-transcode camera hub, pure-Rust Apple HomeKit HAP-IP bridge, Flow Studio automations, live skins, CLI, OpenAPI REST, MCP server, and a self-contained Alder Ridge House local demo sandbox."
url: "https://mfmillersupplyco.com/open-works/sentinel"
updated: "2026-12-08"
---

# sentinel

Open-source single-binary Rust + React 19 PWA self-hosted household control plane (Apache-2.0, v0.4.0)—featuring an interactive 3D spatial digital twin (.stwin v1.2.0) with MEP systems and Service Pages, House Operations Registry with interactive SPAN breaker panel, zero-transcode camera hub, pure-Rust Apple HomeKit HAP-IP bridge, Flow Studio automations, live skins, CLI, OpenAPI REST, MCP server, and a self-contained Alder Ridge House local demo sandbox.

- **Kind:** tool
- **License:** Apache-2.0
- **Status:** published
- **Languages:** Rust, TypeScript
- **Repository:** https://github.com/mfmiller-supply-co/sentinel
- **Related Product:** https://mfmillersupplyco.com/products/sentinel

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
