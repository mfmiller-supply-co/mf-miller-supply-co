---
id: "sentinel"
slug: "sentinel"
name: "sentinel"
summary: "Open-source single-binary Rust + React 19 self-hosted household control plane (Apache-2.0, v0.4.0)—featuring an interactive 3D spatial digital twin (.stwin), zero-transcode camera hub, pure-Rust Apple HomeKit HAP-IP bridge, House Operations Registry, Flow Studio, and MCP server."
kind: "tool"
status: "published"
lifecycleStatus: "published"
license: "Apache-2.0"
languages:
  - "Rust"
  - "TypeScript"
repositoryUrl: "https://github.com/mfmiller-supply-co/sentinel"
documentationUrl: "https://github.com/mfmiller-supply-co/sentinel/blob/main/docs/getting-started.md"
parentProduct: "sentinel"
relatedExperiments: []
relatedArticles:
  - "zero-transcode-cameras-and-hap-ip-in-one-binary"
  - "canonical-commands-as-application-architecture"
highlights:
  - "Single Rust Edition 2024 binary embedding a React 19 + Three.js PBR web interface, backed by bundled SQLite in WAL mode and ChaCha20-Poly1305 encrypted local credentials."
  - "Interactive 3D Spatial Digital Twin (.stwin bundle format) with navigable rooms, floor cutaways, House X-Ray shutoff/circuit overlays, 4-season exterior environments, solar/shadow simulation, Wi-Fi heatmaps, and timed 3D event playback."
  - "Zero-transcode fMP4 camera/doorbell live hub (WebSocket H.264/AAC, RTP two-way talkback, OLED messages), local Hue/LIFX/Ecobee HAP-IP/UniFi integrations, and pure-Rust Apple HomeKit HAP-IP bridging."
  - "Relational House Operations Registry, interactive two-pole breaker panel, visual Flow Studio with offline NOAA solar windows, 6 full-layout skins, installable PWA, OpenAPI 3.1 REST API, CLI, and MCP server."
lastVerifiedAt: "2026-12-08"
---

## Self-Hosted Household Infrastructure in One Binary

**Sentinel** is M.F. Miller Supply Co.'s open-source household control plane (also featured in full under [Products](/products/sentinel)). It compiles a multi-crate Rust 2024 backend and an embedded React 19 + Three.js frontend into a single self-hosted binary backed by bundled SQLite in WAL mode—requiring zero external databases and zero mandatory vendor clouds.

## Workspace Architecture

- **`crates/core` & `crates/application`:** Inward-only domain model, canonical typed Command Bus, scoped auth, lossless House importer, and PDF manual indexing.
- **`crates/storage`:** Diesel + bundled SQLite WAL with ChaCha20-Poly1305 encrypted local device credentials.
- **`crates/integrations`, `crates/integration-protect` & `crates/homekit`:** Local Philips Hue (CLIP v2), LIFX LAN, cloud-free Ecobee HAP-IP, UniFi Network/Protect (zero-transcode fMP4 camera hub, clips, OLED, RTP doorbell talkback), and a pure-Rust Apple HomeKit HAP-IP bridge.
- **`crates/automation`, `crates/api`, `crates/cli` & `crates/mcp`:** Deterministic rule engine with offline NOAA sunrise/sunset calculations, Axum HTTP/WebSocket/SSE server, operational CLI, and scoped stdio/Streamable HTTP MCP server.
- **`dashboard/`:** Embedded React 19 SPA with the Three.js PBR 3D Spatial Digital Twin (`.stwin`), House X-Ray Mode, interactive two-pole breaker panel, Flow Studio, and six Winamp-style full-layout skins.

## Quickstart

Self-host via Docker Compose, Linux `systemd`, or macOS:

```sh
git clone https://github.com/mfmiller-supply-co/sentinel.git
cd sentinel
cp .env.example .env
docker compose up -d
```

See [docs/getting-started.md](https://github.com/mfmiller-supply-co/sentinel/blob/main/docs/getting-started.md) for Docker, Linux/Proxmox, macOS, Tailscale Serve HTTPS, and iPhone PWA installation notes.
