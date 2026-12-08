---
title: "sentinel-studio · Open Works"
description: "Native macOS GPUI + Metal PBR 3D digital twin authoring suite, declarative AI rigging CLI & 18-tool MCP server (sentinel-twin), headless Blender 4.1 parametric twin pipeline, and Swift 6 iOS LiDAR/RoomPlan/VisionKit capture app (SentinelCapture) for Sentinel."
url: "https://mfmillersupplyco.com/open-works/sentinel-studio"
updated: "2026-12-08"
---

# sentinel-studio

Native macOS GPUI + Metal PBR 3D digital twin authoring suite, declarative AI rigging CLI & 18-tool MCP server (sentinel-twin), headless Blender 4.1 parametric twin pipeline, and Swift 6 iOS LiDAR/RoomPlan/VisionKit capture app (SentinelCapture) for Sentinel.

- **Kind:** tool
- **License:** Apache-2.0
- **Status:** published
- **Languages:** Rust, Swift, Python
- **Repository:** https://github.com/mfmiller-supply-co/sentinel-studio
- **Related Product:** https://mfmillersupplyco.com/products/sentinel

---

## Spatial Twin Authoring & Mobile Capture for Sentinel

**`sentinel-studio`** is the open-source authoring and capture half of the [Sentinel](/products/sentinel) ecosystem. It connects physical geometry captured on an iPhone Pro to a native macOS Metal PBR workspace, producing portable, versioned **`.stwin` v1.2.0** bundles that load directly into [sentinel](/open-works/sentinel).

## Three-Stage Local Pipeline

1. **Capture on iPhone (`SentinelCapture` — Swift 6):** Walk rooms with Apple `RoomPlan` and LiDAR photo keyframes, scan single physical appliances or equipment at true metric scale with RealityKit `ObjectCaptureSession`, scan paper plans with VisionKit, and walk exterior lots with True-North ARKit + GPS. Packages write locally as SHA-256 verified `.scpkg` bundles and sync over LAN Wi-Fi or iCloud Drive / Files.
2. **Ingest, Model & Rig on Mac (`Sentinel Studio` — Rust GPUI + wgpu Metal PBR):** Receive `.scpkg` sessions, reconcile equipment labels and serials via optional Gemini or local Ollama Vision, convert scanned USDZ objects to `.glb` through headless Blender 4.1, trace scale-pinned floorplans in the Plans workspace, and inspect onion-peel architectural layers (`Exterior`, `Framing`, `Site`, `1st Floor`, `2nd Floor`).
3. **Analyze & Publish (`.stwin` v1.2.0 + `sentinel-twin` MCP):** Trace active Electrical, Plumbing, HVAC, and Network MEP runs; simulate power outages (`UPS On` vs. `Blackout`) and whole-house water shutoff blast radius; automate declarative scene rigging through the CLI or 18-tool `sentinel-twin` MCP server; and push verified `.stwin` bundles straight to Sentinel Core.

## Reproducible Zero-PII Reference Home: Alder Ridge House

The repository includes a deterministic headless Blender 4.1 generator for **Alder Ridge House**—a fictional Modern Mountain Craftsman reference property complete with 17 rooms, 70 rigged assets, 32 MEP runs, a standing-seam solar roof, battery backup walls, and seasonal `.stwin` v1.2.0 choreography—so contributors and agents can test the entire capture, rigging, and rendering pipeline with zero personal data.
