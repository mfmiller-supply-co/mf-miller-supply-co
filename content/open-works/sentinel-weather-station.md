---
id: "sentinel-weather-station"
slug: "sentinel-weather-station"
name: "sentinel-weather-station"
summary: "Open-hardware modular IEEE 802.3af PoE outdoor weather station designed for Pennsylvania four-season operation and local Ethernet integration with Sentinel—complete with parametric build123d CAD, KiCad schematic/PCB, 1:1 drilling templates, BOM, STEP/STL/GLB exports, 17-step assembly manual, and automated OpenCascade B-Rep clearance tests."
kind: "hardware"
status: "published"
lifecycleStatus: "published"
license: "Apache-2.0"
languages:
  - "Python"
  - "build123d"
  - "KiCad"
  - "Rust"
repositoryUrl: "https://github.com/mfmiller-supply-co/sentinel-weather-station"
parentProduct: "sentinel"
relatedExperiments: []
relatedArticles: []
highlights:
  - "Single-cable IEEE 802.3af PoE architecture built around a Pelican 1050 enclosure, Olimex ESP32-POE-ISO Rev.O, Ubiquiti ETH-SP-G2 surge protector, Davis 6410 anemometer, Davis 7714 passive radiation shield, and Hydreon RG-15 optical rain sensor."
  - "Fully parametric build123d mechanical CAD pipeline generating FreeCAD-ready STEP assemblies, CNC/3D-print STL files, Blender GLB meshes, and custom fabricated parts (ABS backing plate, carrier PCB, aluminum mast saddle, RG-15 arm, and radiation shield mount)."
  - "Automated OpenCascade B-Rep validation suite verifying zero part interference, fastener clearance, Pelican lid swing arc, outdoor cable bend radius, and thread engagement under pytest."
  - "Complete manufacturing and field documentation: KiCad schematic/PCB and wiring specification, CAD-projected engineering drawings, true 1:1 printable Pelican and ABS drilling templates, Bill of Materials, and an illustrated 17-step assembly manual."
visuals:
  - src: "/products/sentinel/weather-station-assembled.webp"
    alt: "Photorealistic Blender render of the assembled Sentinel PoE outdoor weather station mounted on exterior siding"
    caption: "Assembled outdoor siding mount: Davis 6410 anemometer, Hydreon RG-15 optical rain sensor, Pelican 1050 PoE enclosure, Davis 7714 radiation shield, and ETH-SP-G2 surge protector."
    width: 1600
    height: 1200
  - src: "/products/sentinel/weather-station-exploded.webp"
    alt: "Exploded CAD assembly render of the Sentinel PoE outdoor weather station showing internal carrier PCB and mounting hardware"
    caption: "Exploded serviceable assembly generated directly from parametric build123d geometry and headless Blender PBR rendering."
    width: 1600
    height: 1100
lastVerifiedAt: "2026-12-08"
---

## Reproducible Open-Hardware Telemetry Over a Single PoE Cable

**`sentinel-weather-station`** is a dimensionally accurate, parametric mechanical and electrical engineering package for a compact, serviceable outdoor weather station powered and networked over a single **IEEE 802.3af PoE** Ethernet run directly into [Sentinel](/products/sentinel)—eliminating solar batteries, Wi-Fi dropouts in winter cold, and proprietary weather clouds.

Engineered for Pennsylvania four-season weather (freeze-thaw cycles, ice, summer humidity, and UV exposure), every mechanical part, electrical connection, drawing sheet, and clearance check is rebuilt reproducibly from source.

## Hardware & Engineering Deliverables

- **COTS & Custom Mechanical CAD (`cad/`):** Parametric `build123d` models for the Pelican 1050 micro case, Olimex ESP32-POE-ISO Rev.O, Davis 6410 anemometer, Davis 7714 radiation shield, Hydreon RG-15 rain gauge, J-Pipe mast, and Ubiquiti ETH-SP-G2 surge protector—alongside custom-fabricated ABS mounting plate, carrier PCB, aluminum mast saddle, RG-15 cantilever arm, and radiation shield sensor mount.
- **Electrical Package (`electrical/`):** Generated KiCad project, schematic, carrier PCB layout, SVG/PDF wiring diagrams, and Rust firmware hardware contract.
- **Automated B-Rep Verification (`validation/` & `tests/`):** `pytest`-driven OpenCascade solid geometry checks confirming interference-free assembly, lid swing clearance, cable bend radius, and fastener engagement.
- **Fabrication Drawings & Assembly Manual (`drawings/`, `exports/`, `documentation/`):** Engineering elevation and section drawings, true 1:1 printable drilling templates for the Pelican 1050 case and ABS plate, Bill of Materials, STEP/STL/GLB exports, and a 17-step illustrated assembly manual.

## Single-Command Rebuild

```sh
uv sync --python 3.12
python build_all.py --render
```

This regenerates the STEP/STL/GLB assemblies, runs the OpenCascade B-Rep validation suite, rebuilds the KiCad and drawing sheets, compiles the 17-step illustrated assembly manual, and renders photorealistic product visualizations via headless Blender.
