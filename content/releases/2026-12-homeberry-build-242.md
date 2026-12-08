---
id: "release-2026-12-homeberry-build-242"
slug: "homeberry-build-242-cloud-hub-icloud-sync-and-family-map"
title: "Homeberry Build 242: Encrypted iCloud Shared Sync, Optional Cloud Hub, Family Map & Native Hub Installers"
summary: "Shipped Build 242 across iPhone, iPad, and Mac—adding optional zero-knowledge Cloud Hub, end-to-end encrypted iCloud Shared Sync, Family Map background sharing & Co-Pilot, full-screen Connections graph, recurring Calendar links, native Hub installers, and a creator-only one-time Family Upgrade."
status: "published"
version: "Build 242"
date: "2026-12-08"
scope: "product"
productSlug: "homeberry"
openWorkSlug: "homeberry-hub"
highlights:
  - "Optional zero-knowledge Cloud Hub: Sign in with Apple and StoreKit 2 handle vault/member management for households without always-on home hardware, using the exact same on-device encryption keys."
  - "Multi-transport E2EE sync: Added optional end-to-end encrypted iCloud Sync (private spaces and CloudKit shared spaces encrypted on-device with the paired QR key) and encrypted .hbupdate Messages/AirDrop snapshots alongside Nearby Wi-Fi and Homeberry Hub."
  - "Family Map & Apple Maps Co-Pilot: Opt-in time-boxed or low-power background location sharing and route suggestions over a paired Hub or encrypted iCloud Shared Sync, with on-device Saved Places and Mac map mirroring."
  - "Connections graph, recurring Calendar links & Ask Homeberry: Full-screen interactive Connections graph across iPhone, iPad, and Mac, auto-advancing recurring event/birthday links, private on-device Ask Homeberry, AES-256-GCM .prismbackup parity, and child/guardian access policies."
  - "Native single-executable Homeberry Hub & creator-only pricing: One-line SHA-256-verified Hub installers for macOS (plus Menu Bar .dmg), Linux/Raspberry Pi (.deb), and Windows (PowerShell), in-app certificate-pinned Hub Dashboard, one-click homeberry-relay Away-from-Home Access, synced Hub pause, and a creator-only one-time Family Upgrade where personal use and invited members remain free."
externalUrl: "https://homeberry.app"
---

Homeberry Build 242 expands local-first family coordination across iPhone, iPad, and Mac without retreating from zero-account defaults or on-device encryption. Personal workspaces, Private iCloud Sync, AES-256-GCM `.prismbackup` archives, and joining any shared space or Hub you are invited to remain free; only the household or Hub creator needs a one-time Family Upgrade (Apple Family Sharing eligible), while households that prefer not to maintain always-on home hardware can optionally pair zero-knowledge Homeberry Cloud Hub.

Every transport—Nearby Wi-Fi, optional end-to-end encrypted iCloud Sync (private and CloudKit shared spaces), encrypted `.hbupdate` snapshots, self-hosted native [homeberry-hub](/open-works/homeberry-hub) with one-click [homeberry-relay](/open-works/homeberry-relay) away-from-home tunneling, and optional Cloud Hub—converges through the same open-source Rust [homeberry-sync](/open-works/homeberry-sync) CRDT engine with keys that never leave household devices.
