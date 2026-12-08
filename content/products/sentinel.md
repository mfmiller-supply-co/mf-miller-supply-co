---
id: "sentinel"
slug: "sentinel"
name: "Sentinel"
tagline: "Your home. Your infrastructure."
description: "An open-source Apache-2.0 household infrastructure suite—combining a single-binary Rust and React 19 PWA control plane, an interactive 3D spatial digital twin (.stwin v1.2.0) with MEP systems and Service Pages, a House Operations Registry with interactive SPAN breaker panels, deterministic Flow Studio automations, live community skins, a native macOS Metal PBR authoring studio with Swift 6 iOS LiDAR capture, and open-hardware PoE weather telemetry."
category: "connected-home"
lifecycleStatus: "published"
lifecycleNote: "All three repositories—Sentinel Core (v0.4.0), Sentinel Studio + SentinelCapture iOS, and Sentinel PoE Weather Station—are public under Apache-2.0. Try Sentinel locally with zero hardware using the built-in Alder Ridge House sandbox (SENTINEL_DEMO_MODE=1 or docker compose -f compose.demo.yaml up --build)."
status: "published"
featuredOrder: 3
accentTheme: "sentinel"
platforms:
  - "Self-Hosted Linux / macOS / Docker Binary"
  - "Installable PWA (iPhone, iPad, Desktop, Wall Tablet)"
  - "Native macOS Studio (GPUI + Metal PBR)"
  - "iPhone Pro Companion (Swift 6 · RoomPlan / LiDAR)"
  - "Open-Hardware IEEE 802.3af PoE Weather Station"
  - "Apple HomeKit Bridge, CLI, OpenAPI 3.1 & MCP"
audience: "Self-hosters, builders, and households who want one fast, local-first control plane for their physical home—unifying spatial 3D visibility, smart-home devices, security cameras, Apple HomeKit bridging, automations, outdoor weather telemetry, and house records without mandatory vendor clouds."
problemStatement: "Modern connected homes scatter lighting, climate, security cameras, network telemetry, appliance manuals, and automations across a dozen vendor clouds that break when servers go down or policies change—while offering flat lists of toggles detached from the physical rooms and utility runs they control."
engineeringSummary: "Single-binary Rust workspace (Edition 2024, bundled SQLite WAL via Diesel, ChaCha20-Poly1305 encrypted local credentials, pure-Rust HomeKit HAP-IP bridge, zero-transcode fMP4 camera hub + RTP doorbell talkback) paired with an embedded React 19 PWA + Three.js PBR .stwin v1.2.0 digital twin (4.6 MB Alder Ridge House bundle with 5 floors, 17 rooms, 70 assets, 22 MEP runs, and 4 seasonal events), native macOS GPUI + Metal PBR studio, Swift 6 iOS LiDAR capture app, and parametric build123d + KiCad PoE hardware—all published under Apache-2.0."
documentationUrl: "https://github.com/mfmiller-supply-co/sentinel/blob/main/demo/README.md"
publicRepositories:
  - label: "mfmiller-supply-co/sentinel (Apache-2.0 · v0.4.0)"
    url: "https://github.com/mfmiller-supply-co/sentinel"
    kind: "repository"
  - label: "mfmiller-supply-co/sentinel-studio (Apache-2.0)"
    url: "https://github.com/mfmiller-supply-co/sentinel-studio"
    kind: "repository"
  - label: "mfmiller-supply-co/sentinel-weather-station (Apache-2.0)"
    url: "https://github.com/mfmiller-supply-co/sentinel-weather-station"
    kind: "repository"
features:
  - title: "Interactive 3D Digital Twin (.stwin v1.2.0) & Service Pages"
    summary: "Explore your home in a browser-native Three.js PBR 3D twin—floor isolation (Site, Frame, 1st Floor, 2nd Floor, Ext), live Wi-Fi 7 and camera overlays, 3D MEP conduit runs with clickable Equipment Service Page drawers, outage and water-shutoff blast-radius simulation, astronomical sun/weather, and timed seasonal event playback with clip recording."
  - title: "House Operations Registry & Interactive SPAN Breaker Panel"
    summary: "Relational equipment registry spanning Electrical, HVAC, Water, Septic, and Network infrastructure—featuring an interactive two-pole SPAN 200A breaker panel directory (32/32 spaces mapped with live draw and load-shedding priorities), full-text indexed PDF manuals, and scheduled household maintenance logs."
  - title: "Deterministic Flow Studio & Natural-Language Automations"
    summary: "Build reliable local automations via plain-English compilation or visual Flow Studio—supporting offline NOAA sunrise/sunset windows, SPAN grid-outage load shedding, Moen Flo leak shutoff rules, dry-run testing, cooldowns, and loop prevention without cloud round-trips."
  - title: "Live Cameras, Doorbells & Pure-Rust Apple HomeKit Bridge"
    summary: "Shared per-camera fMP4 live hub (-c:v copy H.264 + AAC over WebSocket) with dual-lens UniFi Protect doorbells, timeline scrubbing, MP4 clips, OLED messages, Neural TTS, and live HTTPS two-way RTP talkback—plus local Hue, LIFX, cloud-free Ecobee HAP-IP, UniFi Network, and a pure-Rust Apple HomeKit HAP-IP bridge."
  - title: "Live Full-Layout Skins, Installable PWA & Canonical Command Bus"
    summary: "Switch entire layouts and chrome on the fly across six Winamp-style skins (including Sentinel Studio and Winamp Classic 2.9) plus a zero-code Skin Studio, install as a 390×844 mobile PWA with bottom dock and Face ID passkeys, and drive the web UI, OpenAPI 3.1 REST API, WebSocket bus, CLI, and MCP server from one canonical typed Command Bus."
  - title: "Native macOS Metal PBR Studio, Swift 6 iOS Capture & PoE Hardware"
    summary: "Author .stwin v1.2.0 bundles in Sentinel Studio (GPUI + Metal PBR, 18-tool sentinel-twin MCP server, headless Blender 4.1 pipeline), scan rooms and yards on iPhone Pro with SentinelCapture (Swift 6, RoomPlan, RealityKit, VisionKit), and feed local Ethernet environmental telemetry from the open-hardware IEEE 802.3af PoE Weather Station."
assetSlots:
  - id: "sentinel-core-dashboard"
    caption: "Control Plane Overview (Sentinel Studio skin): live weather, indoor climate, lighting, 4/4 cameras, UniFi network (34 online · 68W), 4 active automations, daily briefing, and upcoming maintenance for Alder Ridge House."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/core-dashboard.webp"
    alt: "Sentinel desktop household control plane overview for Alder Ridge House displaying live weather, 70 degree climate, 5 of 6 lights on, 4 of 4 cameras, UniFi network 34 online at 68 watts, 4 automations, daily briefing, and maintenance schedule"
    width: 1600
    height: 1000
    group: "Control Plane & PWA"
  - id: "sentinel-core-twin-exterior"
    caption: "3D Digital Twin Daytime Exterior: interactive floor isolation (Site, Frame, 1st Floor, 2nd Floor, Ext), live Wi-Fi 7 coverage shells, camera frustums, rooftop solar array, and camera view presets."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/core-twin-exterior.webp"
    alt: "Sentinel 3D House daytime exterior view of Alder Ridge House showing floor isolation bar, Wi-Fi 7 coverage domes, room labels, rooftop solar panels, and Front, Rear Deck, and Aerial camera presets"
    width: 1600
    height: 1000
    group: "Control Plane & PWA"
  - id: "sentinel-core-twin-cutaway"
    caption: "3D Architectural Cutaway, MEP Runs & Service Page Drawer: SPAN 200A Smart Main Electrical Panel highlighted beside Dual Powerwall 3 and 100A Critical Loads Sub-Panel with electrical, plumbing, HVAC, and fiber conduit."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/core-twin-cutaway.webp"
    alt: "Sentinel 3D cutaway view inside the 2-Car EV Garage highlighting the 200A Smart Main Electrical Panel beside Home Battery Wall and 100A Critical Loads Sub-Panel with 3D MEP conduit runs and right-side Equipment Service Page drawer"
    width: 1600
    height: 1000
    group: "Control Plane & PWA"
  - id: "sentinel-core-twin-santa"
    caption: "Seasonal Events Playback (.stwin v1.2.0): Santa's Roof Landing in winter night and snowfall mode with timeline scrubber, Santa Radar toggle, and clip recording."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/core-twin-santa.webp"
    alt: "Sentinel 3D House winter night snowfall view playing the Santa's Roof Landing seasonal event with illuminated holiday roofline lights, timeline scrubber at 9.5 seconds, Santa Radar, and Record Clip controls"
    width: 1600
    height: 1000
    group: "Control Plane & PWA"
  - id: "sentinel-core-circuits-panel"
    caption: "House Operations Registry & Interactive SPAN 200A Breaker Panel: 32/32 spaces mapped across solar PV backfeed, Dual Powerwall 3, critical loads feeder, EV charger, heat pump, and induction range with live draw."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/core-circuits-panel.webp"
    alt: "Sentinel interactive SPAN 200A Smart Main Electrical Panel view showing 3.72 kW live draw, 32 of 32 spaces mapped, and individual 240V two-pole circuit breakers with must-have and non-essential load shedding priorities"
    width: 1600
    height: 1000
    group: "Control Plane & PWA"
  - id: "sentinel-core-flow-studio"
    caption: "Deterministic Automations & Flow Studio: plain-English rule compiler with dry-run preview alongside 4 active Alder Ridge flows (Grid Outage Load Shedding, Holiday Dusk Roofline, Moen Flo Leak Shutoff, NOAA Sunset Lighting)."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/core-flow-studio.webp"
    alt: "Sentinel Automations and Flow Studio workspace displaying the plain-English automation builder and four enabled rules for grid outage load shedding, holiday dusk roofline lights, Moen Flo leak shutoff, and NOAA sunset exterior sconces"
    width: 1600
    height: 1000
    group: "Control Plane & PWA"
  - id: "sentinel-core-skin-winamp"
    caption: "Live Skin Switcher Showcase: Winamp Classic 2.9 full-layout skin with top LCD marquee, green accents, and bottom transport dock—swapped live without touching code."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/core-skin-winamp.webp"
    alt: "Sentinel household dashboard running the Winamp Classic 2.9 full-layout skin featuring recessed dark LCD marquee header, emerald green controls, and bottom navigation dock"
    width: 1600
    height: 1000
    group: "Control Plane & PWA"
  - id: "sentinel-core-mobile-home"
    caption: "Mobile PWA Overview (390×844): responsive dark household dashboard with weather, climate, lighting pills, daily briefing, maintenance cards, and bottom dock."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/core-mobile-home.webp"
    alt: "Sentinel mobile PWA Home screen at 390 by 844 resolution showing Alder Ridge weather, 6 lights on, 70 degree climate, 4 cameras, daily briefing, upcoming maintenance tasks, and bottom tab dock"
    width: 540
    height: 1169
    group: "Control Plane & PWA"
  - id: "sentinel-core-mobile-twin"
    caption: "Mobile PWA 3D Digital Twin (390×844): touch-friendly floor isolation bar, right-hand quick-action rail, device drawer, and Front / Rear Deck / Aerial presets."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/core-mobile-twin.webp"
    alt: "Sentinel mobile PWA 3D House screen at 390 by 844 resolution showing Alder Ridge House exterior with touch floor isolation bar, quick-action rail, Devices pill, and camera view presets"
    width: 540
    height: 1169
    group: "Control Plane & PWA"
  - id: "sentinel-studio-viewport"
    caption: "Sentinel Studio (macOS GPUI + Metal PBR): Alder Ridge House 3D viewport with scene tree, floating asset labels, and SPAN 200A Main Electrical Panel inspector."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/studio-viewport.webp"
    alt: "Sentinel Studio on macOS displaying the Alder Ridge House 3D Metal PBR viewport, left room and site asset hierarchy, floating labels over the solar roof and yard, and right-hand SPAN 200A Smart Main Electrical Panel inspector"
    width: 1600
    height: 970
    group: "macOS Studio & iOS"
  - id: "sentinel-studio-systems"
    caption: "Systems & Resilience Graph: 32 traced MEP runs across Electrical, Plumbing, HVAC, and Network & Site with 73% UPS-backed outage simulation and Water Shutoff Scope."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/studio-systems.webp"
    alt: "Sentinel Studio Systems workspace showing 13 Electrical, 8 Plumbing, 2 HVAC, and 9 Network and Site runs, a 73 percent online UPS Power Outage simulation comparing Protected and Offline loads, and Water Shutoff Scope"
    width: 1600
    height: 970
    group: "macOS Studio & iOS"
  - id: "sentinel-studio-blueprints"
    caption: "Plans Workspace: scale-pinned floorplan tracing with wall, door, window, and garden bed tools for generating 3D architectural shells."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/studio-blueprints.webp"
    alt: "Sentinel Studio Plans view displaying scale pins P1 through P4 on a blueprint grid with Draw Wall, Door, Window, Garden Bed, Generate 3D Shell, and AI Auto-Trace controls"
    width: 1600
    height: 970
    group: "macOS Studio & iOS"
  - id: "sentinel-ios-sessions"
    caption: "SentinelCapture (iOS, Swift 6): local capture sessions for Alder Ridge House (Demo) with Sync All, Scan Plan, RoomPlan multi-room StructureBuilder merge, and SYNCED status badges."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/ios-sessions.webp"
    alt: "SentinelCapture iPhone Sessions screen showing 4 capture packages uploading to Alder Ridge House Demo, Sync All and Scan Plan buttons, Merge 3 Rooms into Unified House card, and synced RoomPlan and outdoor yard scan entries"
    width: 540
    height: 1175
    group: "macOS Studio & iOS"
  - id: "sentinel-ios-room-scanner"
    caption: "Room Scanner HUD: live level crosshair and tilt readout overlaid on the ground-floor interior cutaway during RoomPlan capture."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/ios-room-scanner.webp"
    alt: "SentinelCapture iPhone Room Scanner viewfinder showing a green ideal -2 degree tilt crosshair over the cutaway interior and MEP routes with Room, Object, and Yard mode switcher"
    width: 540
    height: 1175
    group: "macOS Studio & iOS"
  - id: "sentinel-ios-yard-capture"
    caption: "Outdoor Yard Capture HUD: True-North ARKit and GPS exterior walk interface aligned over the Alder Ridge House standing-seam solar roof facade."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/ios-yard-capture.webp"
    alt: "SentinelCapture iPhone Yard Capture viewfinder showing a green ideal -3 degree tilt crosshair over the Alder Ridge House exterior cedar siding and solar roof with Start capture control"
    width: 540
    height: 1175
    group: "macOS Studio & iOS"
  - id: "sentinel-alder-exterior-day"
    caption: "Alder Ridge House (Daytime Metal PBR): Modern Mountain Craftsman reference twin with standing-seam solar roof, cedar siding, and zero personal data."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/alder-exterior-day.webp"
    alt: "1600 by 1000 Metal PBR daytime exterior render of the fictional Alder Ridge House demo twin featuring dark standing-seam solar roof, warm cedar siding, driveway, and surrounding evergreens"
    width: 1600
    height: 1000
    group: "3D Twin Renders"
  - id: "sentinel-alder-cutaway-systems"
    caption: "Ground-Floor Cutaway & MEP Routes: translucent interior floorplan exposing color-coded 3D electrical, plumbing, HVAC, and PoE network runs."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/alder-cutaway-systems.webp"
    alt: "1600 by 1000 Metal PBR cutaway render of Alder Ridge House showing ground-floor rooms, mechanical equipment, and color-coded 3D electrical, plumbing, HVAC, and PoE network lines"
    width: 1600
    height: 1000
    group: "3D Twin Renders"
  - id: "sentinel-alder-framing-xray"
    caption: "Structural Framing X-Ray: two-story cutaway isolating roof rafters, floor plates, room geometry, and vertical utility risers."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/alder-framing-xray.webp"
    alt: "1600 by 1000 Metal PBR two-story structural framing X-ray render of Alder Ridge House showing translucent exterior walls, upper bedrooms, roof framing members, and utility risers"
    width: 1600
    height: 1000
    group: "3D Twin Renders"
  - id: "sentinel-alder-santa-night"
    caption: "Seasonal Event Choreography (.stwin v1.2.0): winter night lighting with illuminated holiday roofline strings and timed Santa Tracker roof landing."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/alder-santa-night.webp"
    alt: "1600 by 1000 Metal PBR winter night render of Alder Ridge House with warm white holiday roofline lights, glowing lawn decoration, and seasonal sleigh and reindeer positioned on the roof"
    width: 1600
    height: 1000
    group: "3D Twin Renders"
  - id: "sentinel-weather-assembled"
    caption: "Sentinel PoE Weather Station (Assembled): parametric Blender PBR render showing Davis 6410 anemometer, Hydreon RG-15 rain sensor, Pelican 1050 PoE hub, and Davis 7714 radiation shield."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/weather-station-assembled.webp"
    alt: "Photorealistic Blender render of the assembled Sentinel IEEE 802.3af PoE outdoor weather station mounted on exterior siding with mast, anemometer, optical rain sensor, Pelican 1050 enclosure, and radiation shield"
    width: 1600
    height: 1200
    group: "PoE Hardware"
  - id: "sentinel-weather-exploded"
    caption: "Sentinel PoE Weather Station (Exploded Assembly): serviceable mast saddle, transparent Pelican 1050 enclosure housing the Olimex ESP32-POE-ISO carrier PCB, cable glands, and ETH-SP-G2 surge protector."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/sentinel/weather-station-exploded.webp"
    alt: "Exploded Blender CAD assembly render of the Sentinel PoE Weather Station showing separated anemometer, Hydreon RG-15 arm, open Pelican 1050 enclosure with ESP32-POE-ISO PCB, radiation shield, and ETH-SP-G2 surge protector"
    width: 1600
    height: 1100
    group: "PoE Hardware"
relatedArticles:
  - "zero-transcode-cameras-and-hap-ip-in-one-binary"
  - "canonical-commands-as-application-architecture"
relatedExperiments: []
relatedOpenWorks:
  - "sentinel"
  - "sentinel-studio"
  - "sentinel-weather-station"
licensing: "Full three-repository ecosystem published openly under the Apache-2.0 License: mfmiller-supply-co/sentinel (control plane, v0.4.0), mfmiller-supply-co/sentinel-studio (macOS Metal PBR studio + Swift 6 iOS capture app), and mfmiller-supply-co/sentinel-weather-station (open-hardware PoE CAD/KiCad package)."
lastVerifiedAt: "2026-12-08"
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
