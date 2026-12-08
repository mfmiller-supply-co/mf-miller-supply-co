---
id: "release-2026-12-sentinel-open-source-ecosystem"
slug: "sentinel-open-source-ecosystem-and-alder-ridge-demo"
title: "Sentinel Open-Source Suite & Alder Ridge House Local Demo Sandbox (Apache-2.0)"
summary: "Published sentinel-studio (native macOS GPUI + Metal PBR 3D digital twin studio and Swift 6 iOS SentinelCapture app) and sentinel-weather-station (parametric IEEE 802.3af PoE outdoor hardware) openly under Apache-2.0 alongside Sentinel Core's zero-PII Alder Ridge House local sandbox."
status: "published"
version: "0.4.1"
date: "2026-12-08"
scope: "product"
productSlug: "sentinel"
openWorkSlug: "sentinel-studio"
highlights:
  - "Published mfmiller-supply-co/sentinel-studio under Apache-2.0, including the native macOS GPUI + Metal PBR twin studio, 18-tool sentinel-twin MCP server, headless Blender 4.1 pipeline, and Swift 6 SentinelCapture iOS app."
  - "Published mfmiller-supply-co/sentinel-weather-station under Apache-2.0 with parametric build123d CAD, KiCad schematic/PCB, 1:1 drilling templates, STEP/STL/GLB exports, 17-step manual, and automated OpenCascade B-Rep checks."
  - "Bundled the zero-PII Alder Ridge House .stwin v1.2.0 digital twin (4.6 MB, 5 floors, 17 rooms, 70 assets, 22 MEP runs, 4 seasonal events) as a self-contained local sandbox (SENTINEL_DEMO_MODE=1 / docker compose -f compose.demo.yaml up --build) with verified WebP captures across desktop, mobile PWA, macOS Studio, iOS, and PoE hardware."
externalUrl: "https://github.com/mfmiller-supply-co/sentinel"
---

All three repositories in the [Sentinel](/products/sentinel) household infrastructure stack—[sentinel](/open-works/sentinel), [sentinel-studio](/open-works/sentinel-studio), and [sentinel-weather-station](/open-works/sentinel-weather-station)—are now public under the **Apache-2.0 License**, anchored by the reproducible, zero-PII **Alder Ridge House** `.stwin` v1.2.0 reference home and local demo sandbox.
