---
id: "sentinel"
slug: "sentinel"
name: "Sentinel"
tagline: "Your home. Your infrastructure."
description: "A self-hosted, single-binary Rust and React operating layer for the connected home—unifying local device control, automation, Apple HomeKit bridging, a house operations registry, and a canonical command bus."
category: "connected-home"
lifecycleStatus: "personal-infrastructure"
lifecycleNote: "Built and operated as personal household infrastructure and an architectural proving ground; not currently offered as a commercial product."
status: "published"
featuredOrder: 3
accentTheme: "sentinel"
platforms:
  - "Self-Hosted Linux / macOS Binary"
  - "Web (iPhone, iPad, Desktop, Wall Tablet)"
  - "Apple HomeKit Bridge"
  - "CLI & MCP"
audience: "Currently built for founder household operations and as a reference engineering architecture demonstrating local ownership, single-binary simplicity, and canonical command-driven systems."
problemStatement: "Modern connected homes scatter lighting, climate, security cameras, network telemetry, appliance manuals, and automations across a dozen vendor clouds that break when servers go down or policies change."
engineeringSummary: "Single-binary Rust workspace (Edition 2024, SQLite WAL via Diesel, pure-Rust HomeKit HAP-IP bridge, zero-transcode fMP4 camera streaming) paired with a React 19 + TanStack + VoidZero web interface and a canonical Command & Query Bus driving HTTP, CLI, WebSocket, and MCP adapters."
publicRepositories: []
features:
  - title: "Canonical Command & Query Architecture"
    summary: "Every state mutation and operational read routes through one typed application command bus—allowing the web dashboard, keyboard shortcuts, CLI, automation engine, and MCP server to share identical contracts and authorization."
  - title: "Local-First Device Control & HomeKit Bridging"
    summary: "Communicates locally over LAN protocols for lighting, climate, presence, and cameras while exposing non-native devices cleanly into Apple Home via a native Rust HAP-IP bridge."
  - title: "House Operations Registry"
    summary: "Relational registry for electrical panels, HVAC, water, and network equipment—linking assets, circuit directories, indexed PDF manuals, and maintenance history inside a single backed-up SQLite database."
  - title: "Deterministic Automations & Offline Solar Windows"
    summary: "Rule engine with dry-run testing, cooldowns, loop prevention, and offline NOAA sunrise/sunset calculations so home behavior never depends on an upstream cloud."
assetSlots:
  - id: "sentinel-architecture-plate"
    caption: "Canonical command bus, single-binary Rust runtime, and local LAN adapter architecture."
    kind: "architecture-diagram"
    status: "implemented-diagram"
  - id: "sentinel-sanitized-capture"
    caption: "Sanitized interface screenshots using fictional household fixture data."
    kind: "verified-screenshot"
    status: "awaiting-verified-asset"
relatedArticles:
  - "canonical-commands-as-application-architecture"
relatedExperiments: []
relatedOpenWorks: []
licensing: "Personal infrastructure project (Apache-2.0 workspace internally); private deployment details, network topology, and household data are never published."
lastVerifiedAt: "2026-11-30"
---

## Personal Infrastructure as an Engineering Proving Ground

Sentinel is not a venture-backed smart-home startup or a commercial cloud service. It is real, single-binary software built to run an actual home reliably without mandatory vendor clouds—and it has quietly shaped the engineering discipline behind M.F. Miller Supply Co.

When software runs a household every day, architectural shortcuts reveal themselves quickly. Cloud polling adds latency and failure modes; fragile multi-container stacks turn simple updates into weekend chores; ad-hoc UI handlers drift out of sync with automations and APIs.

## Architectural Patterns Carried Across the Studio

Several foundational patterns used throughout this studio website originated directly in Sentinel:

1. **Inward-only domain boundaries:** Core models, capabilities, commands, and events remain independent of database drivers, HTTP frameworks, and vendor SDKs.
2. **One canonical command bus:** Navigation, shortcuts, command palettes, APIs, and agent interfaces invoke the same typed command registry rather than duplicating logic across surfaces.
3. **Single-binary operational restraint:** SQLite in WAL mode, embedded migrations, and minimal external dependencies keep long-term maintenance calm and predictable.
4. **Honest privacy boundaries:** Credentials are encrypted at rest and never exposed across public boundaries. On this website, Sentinel is documented purely through its public engineering principles and architecture—never real household networks, addresses, or personal data.
