---
id: "homeberry"
slug: "homeberry"
name: "Homeberry"
tagline: "A private workspace for family life."
description: "An offline-first, native Apple workspace for household planning, shared family pages, Family Map, documents, and everyday coordination—with local SQLite ownership by default, optional end-to-end encrypted iCloud Sync, self-hosted Homeberry Hub, or optional zero-knowledge Cloud Hub."
category: "family-workspace"
lifecycleStatus: "private-beta"
lifecycleNote: "In active development and daily household use across iPhone, iPad, and Mac (Build 277) ahead of public release."
status: "published"
featuredOrder: 1
accentTheme: "homeberry"
platforms:
  - "iPhone"
  - "iPad"
  - "Mac"
  - "Optional Self-Hosted Hub (macOS, Linux, Windows)"
  - "Optional Zero-Knowledge Cloud Hub"
audience: "Families and individuals who want a calm, dependable home for notes, checklists, documents, routines, and shared household context without surrendering ownership to a subscription cloud."
problemStatement: "Everyday family information ends up fractured across messaging threads, cloud note apps built for corporate teams, paper packets on the counter, and services that hold personal history behind accounts and monthly fees."
engineeringSummary: "Built natively in Swift 6 across SwiftUI, UIKit, AppKit, and TextKit on top of a shared Rust document, Markdown, CRDT (yrs), and SQLite core. Sync converges cleanly across Nearby Wi-Fi, optional end-to-end encrypted iCloud Sync (private and CloudKit shared spaces), encrypted .hbupdate Messages/AirDrop snapshots, self-hosted Homeberry Hub (+ blind TLS 1.3 homeberry-relay), or optional zero-knowledge Cloud Hub—all using the same on-device encryption keys."
website: "https://homeberry.app"
documentationUrl: "https://homeberry.app/how-it-works"
publicRepositories:
  - label: "homeberry-sync (MIT / Apache-2.0)"
    url: "https://github.com/homeberry-app/homeberry-sync"
    kind: "repository"
  - label: "homeberry-hub (MIT / Apache-2.0)"
    url: "https://github.com/homeberry-app/homeberry-hub"
    kind: "repository"
  - label: "homeberry-relay (MIT · in homeberry-sync)"
    url: "https://github.com/homeberry-app/homeberry-sync/tree/main/crates/homeberry-relay"
    kind: "repository"
  - label: "homeberry-hub-releases (SHA-256 Verified Binaries)"
    url: "https://github.com/homeberry-app/homeberry-hub-releases"
    kind: "repository"
features:
  - title: "Today, Shared Spaces, Connections Graph & Ask Homeberry"
    summary: "Move calmly between today's checklists, auto-advancing recurring Calendar event and birthday links, and durable family pages. Explore how household pages relate in a full-screen Connections graph across iPhone, iPad, and Mac, and ask private on-device questions grounded in your own pages via Ask Homeberry."
  - title: "Family Map & Apple Maps Co-Pilot"
    summary: "Opt-in, time-boxed or background low-power household location sharing and route suggestions over a paired Hub or encrypted iCloud Shared Sync—paired with on-device Saved Places and Mac map mirroring."
  - title: "Pre-Device Child Profiles, Guardian Policies & Caregiver Sheets"
    summary: "Keep birthdays, clothing sizes, allergies, routines, and pediatrician details in one shared place with child and guardian access policies alongside printable caregiver PDFs whenever someone watches the kids."
  - title: "Universal Capture, Offline Vision OCR & .prismbackup Parity"
    summary: "Save links from Safari or scan receipts, school flyers, and documents using on-device Apple Vision OCR into your local SQLite library, with exact Markdown recovery and AES-256-GCM .prismbackup parity across iPhone, iPad, and Mac."
  - title: "Multi-Transport End-to-End Encrypted Sync"
    summary: "Converge seamlessly across Nearby Wi-Fi, optional end-to-end encrypted iCloud Sync (private spaces and CloudKit shared spaces encrypted on-device with the paired QR key), encrypted .hbupdate Messages/AirDrop snapshots, self-hosted Homeberry Hub, or optional zero-knowledge Cloud Hub."
  - title: "Honest Ownership & Creator-Only Family Upgrade"
    summary: "Personal workspaces, Private iCloud Sync, encrypted local backups, and joining any shared space or Hub you are invited to are always free. Only the household or Hub creator needs a one-time Family Upgrade (Apple Family Sharing eligible, no mandatory subscription), with optional Cloud Hub available separately."
assetSlots:
  - id: "homeberry-workspace-capture"
    caption: "Verified macOS and iPhone application screenshots (light and dark appearances)."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/homeberry/mac-light.webp"
relatedArticles:
  - "concentric-reach-sync-architecture"
  - "blind-tls-relay-prly0001-in-rust"
  - "software-for-the-things-that-matter"
relatedExperiments:
  - "local-first-sync"
relatedOpenWorks:
  - "homeberry-sync"
  - "homeberry-hub"
  - "homeberry-relay"
licensing: "Proprietary native Apple applications (free personal workspace, Private iCloud Sync, encrypted backups, and invited-member access; creator-only one-time Family Upgrade eligible for Apple Family Sharing; optional Cloud Hub subscription). Open-source sync/hub/relay stack published under github.com/homeberry-app: homeberry-sync (MIT OR Apache-2.0, including the MIT crates/homeberry-relay), homeberry-hub (MIT OR Apache-2.0), and SHA-256 verified binaries (homeberry-hub-releases)."
lastVerifiedAt: "2026-12-18"
---

## Built for Real Households, Not Enterprise Teams

Most workspace software assumes you are running a software company. Homeberry starts from a quieter, more durable premise: families need a dependable place for recipes, packing lists, pediatrician notes, school forms, home maintenance logs, recurring events, and shared daily checklists—and those records belong to the family, not a third-party SaaS database.

Homeberry opens immediately on iPhone, iPad, or Mac without creating an account or signing into a cloud portal. Move between today's lists, auto-advancing recurring Calendar links and birthdays, an interactive full-screen **Connections** graph of how your pages relate, private on-device **Ask Homeberry** lookups grounded in your own notes, and opt-in **Family Map & Apple Maps Co-Pilot** sharing with on-device Saved Places and Mac map mirroring.

## Ownership & Pricing Without Rent Traps

- **Always free for everyday use and invited members:** Personal workspaces, Private iCloud Sync, encrypted local backups, and **joining any shared space or Hub you are invited to** are free with no account wall.
- **Creator-only one-time Family Upgrade:** Only the household or Hub creator needs a one-time Family Upgrade—eligible for Apple Family Sharing, with no mandatory recurring subscription.
- **Optional zero-knowledge Cloud Hub:** For households that prefer not to keep always-on hardware running at home, an optional **Homeberry Cloud Hub** subscription uses Sign in with Apple and StoreKit 2 strictly for vault and member management while preserving the exact same on-device end-to-end encryption—keys never leave your devices.

## Local-First Architecture & Multi-Transport Sync

Underneath its native Swift 6 interface sits a shared Rust document, CRDT, and storage core:

- **SQLite & `.prismbackup` parity on every device:** Stable block identities, revision guards, conflict preservation, exact Markdown export, and **AES-256-GCM `.prismbackup`** encrypted archives work identically across iPhone, iPad, and Mac.
- **One CRDT across every transport:** Live collaboration converges cleanly across **Nearby Wi-Fi**, **optional end-to-end encrypted iCloud Sync** (both private spaces and CloudKit shared spaces encrypted on-device with the paired QR key), encrypted **`.hbupdate` Messages/AirDrop snapshots**, self-hosted **Homeberry Hub**, or optional **Cloud Hub**—all powered by our dual-licensed Rust [homeberry-sync](/open-works/homeberry-sync) workspace (`yrs` CRDT, `HBSYNC01` ChaCha20-Poly1305 envelopes, `#![forbid(unsafe_code)]`).
- **Self-hosted native Hub & blind TLS 1.3 relay:** Run [homeberry-hub](/open-works/homeberry-hub) as a single native executable on macOS, Linux/Raspberry Pi, or Windows (no Docker required) with SHA-256 verified OTA updates via [homeberry-hub-releases](https://github.com/homeberry-app/homeberry-hub-releases), and enable one-click away-from-home access via [homeberry-relay](/open-works/homeberry-relay) (a stateless zero-knowledge blind TLS 1.3 tunnel requiring no VPN, dynamic DNS, or router port forwarding).
- **Native Apple capabilities first:** On-device Apple Vision OCR, Apple Calendar and Reminders links, child/guardian access policies with printable caregiver PDFs, Safari capture, and Share extensions integrate directly with Apple platforms rather than duplicating them.
