---
id: "sentinel-studio"
slug: "sentinel-studio"
name: "sentinel-studio"
summary: "Native macOS GPUI + Metal PBR 3D digital twin authoring suite, declarative AI rigging CLI & 18-tool MCP server (sentinel-twin), headless Blender 4.1 parametric twin pipeline, and Swift 6 iOS LiDAR/RoomPlan/VisionKit capture app (SentinelCapture) for Sentinel."
kind: "tool"
status: "published"
lifecycleStatus: "published"
license: "Apache-2.0"
languages:
  - "Rust"
  - "Swift"
  - "Python"
repositoryUrl: "https://github.com/mfmiller-supply-co/sentinel-studio"
parentProduct: "sentinel"
relatedExperiments: []
relatedArticles:
  - "zero-transcode-cameras-and-hap-ip-in-one-binary"
highlights:
  - "Native macOS GPUI + wgpu Metal PBR 3D viewport with onion-peel architectural layers (Exterior, Framing, 1st Floor, 2nd Floor, Site), Day/Night atmosphere, seasonal decor modes, and interactive 3D equipment rigging."
  - "Systems & resilience graph engine inspecting MEP runs across Electrical, Plumbing, HVAC, and Network & Site with UPS vs. Blackout outage simulations, Water Shutoff Scope tracing, Wi-Fi coverage heatmaps, and solar/shadow tools."
  - "Declarative AI rigging CLI and 18-tool sentinel-twin MCP server alongside a headless Blender 4.1 parametric twin pipeline—including the reproducible, zero-PII Alder Ridge House demo generator and .stwin v1.2.0 seasonal choreography."
  - "Native Swift 6 SentinelCapture iOS companion app combining Apple RoomPlan multi-room merging, RealityKit Object Capture, VisionKit blueprint capture, True-North ARKit/GPS yard walks, and SHA-256 verified .scpkg Wi-Fi sync."
visuals:
  - src: "/products/sentinel/studio-viewport.webp"
    alt: "Sentinel Studio macOS GPUI and Metal PBR 3D viewport showing Alder Ridge House, scene tree, floating asset labels, and SPAN 200A Main Electrical Panel inspector"
    caption: "Sentinel Studio (macOS GPUI + Metal PBR): Alder Ridge House 3D viewport, asset hierarchy, and SPAN 200A Panel inspector."
    width: 1600
    height: 970
  - src: "/products/sentinel/studio-systems.webp"
    alt: "Sentinel Studio Systems workspace showing 32 MEP runs, 73 percent UPS-backed power outage resilience, and Water Shutoff Scope"
    caption: "Systems & Resilience workspace: 32 MEP runs, UPS-backed outage simulation (73% online), and Water Shutoff Scope tracing."
    width: 1600
    height: 970
  - src: "/products/sentinel/alder-framing-xray.webp"
    alt: "Alder Ridge House two-story structural framing X-ray cutaway render"
    caption: "Two-story structural framing X-ray render generated from the reproducible headless Blender 4.1 Alder Ridge House pipeline."
    width: 1600
    height: 1000
  - src: "/products/sentinel/ios-sessions.webp"
    alt: "SentinelCapture iOS Sessions view showing Alder Ridge House Demo capture packages, RoomPlan merge card, and synced badges"
    caption: "SentinelCapture (Swift 6 iOS): local .scpkg capture queue with RoomPlan multi-room merge and Studio Wi-Fi sync."
    width: 540
    height: 1175
lastVerifiedAt: "2026-12-08"
---

## Spatial Twin Authoring & Mobile Capture for Sentinel

**`sentinel-studio`** is the open-source authoring and capture half of the [Sentinel](/products/sentinel) ecosystem. It connects physical geometry captured on an iPhone Pro to a native macOS Metal PBR workspace, producing portable, versioned **`.stwin` v1.2.0** bundles that load directly into [sentinel](/open-works/sentinel).

## Three-Stage Local Pipeline

1. **Capture on iPhone (`SentinelCapture` — Swift 6):** Walk rooms with Apple `RoomPlan` and LiDAR photo keyframes, scan single physical appliances or equipment at true metric scale with RealityKit `ObjectCaptureSession`, scan paper plans with VisionKit, and walk exterior lots with True-North ARKit + GPS. Packages write locally as SHA-256 verified `.scpkg` bundles and sync over LAN Wi-Fi or iCloud Drive / Files.
2. **Ingest, Model & Rig on Mac (`Sentinel Studio` — Rust GPUI + wgpu Metal PBR):** Receive `.scpkg` sessions, reconcile equipment labels and serials via optional Gemini or local Ollama Vision, convert scanned USDZ objects to `.glb` through headless Blender 4.1, trace scale-pinned floorplans in the Plans workspace, and inspect onion-peel architectural layers (`Exterior`, `Framing`, `Site`, `1st Floor`, `2nd Floor`).
3. **Analyze & Publish (`.stwin` v1.2.0 + `sentinel-twin` MCP):** Trace active Electrical, Plumbing, HVAC, and Network MEP runs; simulate power outages (`UPS On` vs. `Blackout`) and whole-house water shutoff blast radius; automate declarative scene rigging through the CLI or 18-tool `sentinel-twin` MCP server; and push verified `.stwin` bundles straight to Sentinel Core.

## Reproducible Zero-PII Reference Home: Alder Ridge House

The repository includes a deterministic headless Blender 4.1 generator for **Alder Ridge House**—a fictional Modern Mountain Craftsman reference property complete with 17 rooms, 70 rigged assets, 32 MEP runs, a standing-seam solar roof, battery backup walls, and seasonal `.stwin` v1.2.0 choreography—so contributors and agents can test the entire capture, rigging, and rendering pipeline with zero personal data.
