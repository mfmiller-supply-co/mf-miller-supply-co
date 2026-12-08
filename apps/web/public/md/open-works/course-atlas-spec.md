---
title: "course-atlas-spec · Open Works"
description: "Open JSON Schemas for versioned golf course GeoJSON bundles (v1 & v2), incremental course patches, and an open BLE club grip sensor advertising protocol."
url: "https://mfmillersupplyco.com/open-works/course-atlas-spec"
updated: "2026-12-08"
---

# course-atlas-spec

Open JSON Schemas for versioned golf course GeoJSON bundles (v1 & v2), incremental course patches, and an open BLE club grip sensor advertising protocol.

- **Kind:** specification
- **License:** MIT
- **Status:** open-specification
- **Languages:** JSON Schema, Markdown, JavaScript
- **Repository:** https://github.com/dispersion-app/course-atlas-spec
- **Related Product:** https://mfmillersupplyco.com/products/dispersion

---

## Interoperable Course & Hardware Standards

Golf course geometry and club sensor broadcasts are infrastructure, not proprietary secrets. `course-atlas-spec` defines durable, portable formats so mappers, researchers, hardware tinkerers, and golf applications can exchange verified course features and club-tag packets without lock-in.

## Specifications Included

1. **Open Course Atlas Bundle Schema v2 (`schemas/atlas-course.v2.schema.json`)** — Portable ODbL 1.0-compatible GeoJSON bundle supporting composite routings, historical renovations, inner polygon rings (such as island greens or bunker islands), and mandatory source provenance on every mapped feature.
2. **Open Course Atlas Incremental Patch Schema v2 (`schemas/atlas-patch.v2.schema.json`)** — Compact, auditable deltas applied cleanly against a known `baseRevision` without retransmitting an entire course bundle.
3. **Course Atlas Bundle Schema v1 (`schemas/course-bundle.v1.schema.json`)** — Preserved for backwards compatibility with early bundles.
4. **BLE Club Grip Sensor Protocol v1 (`specs/ble-club-sensor-v1.md`)** — Open Bluetooth Low Energy advertising payload format (`D15P0001-0000-4000-8000-00805F9B34FB`) enabling low-cost open hardware club tags.
