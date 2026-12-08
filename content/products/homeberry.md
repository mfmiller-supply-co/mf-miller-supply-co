---
id: "homeberry"
slug: "homeberry"
name: "Homeberry"
tagline: "A private workspace for family life."
description: "An offline-first, native Apple workspace for household planning, shared family pages, documents, and everyday coordination—without mandatory cloud accounts or vendor lock-in."
category: "family-workspace"
lifecycleStatus: "private-beta"
lifecycleNote: "In active development and household use on iPhone, iPad, and Mac ahead of public release."
status: "published"
featuredOrder: 1
accentTheme: "homeberry"
platforms:
  - "iPhone"
  - "iPad"
  - "Mac"
  - "Optional Self-Hosted Hub"
audience: "Families and individuals who want a calm, dependable home for notes, checklists, documents, routines, and shared household context without surrendering ownership to a subscription cloud."
problemStatement: "Everyday family information ends up fractured across messaging threads, cloud note apps built for corporate teams, paper packets on the counter, and services that hold personal history behind accounts and monthly fees."
engineeringSummary: "Built natively in Swift 6 across SwiftUI, UIKit, AppKit, and TextKit on top of a shared Rust document, Markdown, CRDT, and SQLite core. Sync works locally over Wi-Fi or through the open-source self-hosted Homeberry Hub powered by homeberry-sync."
website: "https://homeberry.app"
documentationUrl: "https://homeberry.app/how-it-works"
publicRepositories:
  - label: "homeberry-sync (MIT / Apache-2.0)"
    url: "https://github.com/homeberry-app/homeberry-sync"
    kind: "repository"
  - label: "homeberry-hub (MIT / Apache-2.0)"
    url: "https://github.com/homeberry-app/homeberry-hub"
    kind: "repository"
  - label: "homeberry-relay (Blind TLS 1.3 Relay)"
    url: "https://github.com/homeberry-app/homeberry-relay"
    kind: "repository"
features:
  - title: "Today & Shared Family Spaces"
    summary: "Move calmly between today's checklists, opt-in Apple Calendar and Reminders links, and durable family pages for routines, trips, meals, and household records."
  - title: "Pre-Device Child Profiles & Caregiver Sheets"
    summary: "Keep birthdays, clothing sizes, allergies, routines, and pediatrician details in one shared place—and print a clean caregiver sheet whenever someone watches the kids."
  - title: "Universal Capture & Offline Vision OCR"
    summary: "Save links from Safari or scan receipts, school flyers, and documents using on-device Apple Vision OCR straight into your private SQLite library."
  - title: "Private Ownership by Default"
    summary: "Everything lives locally on your Apple devices with exact Markdown recovery, end-to-end encrypted household sync, and zero mandatory cloud accounts."
assetSlots:
  - id: "homeberry-workspace-capture"
    caption: "Verified macOS and iPhone application screenshots (light and dark appearances)."
    kind: "verified-screenshot"
    status: "implemented-diagram"
    path: "/products/homeberry/mac-light.webp"
relatedArticles:
  - "software-for-the-things-that-matter"
relatedExperiments:
  - "local-first-sync"
relatedOpenWorks:
  - "homeberry-sync"
  - "homeberry-hub"
licensing: "Proprietary native Apple applications and core workspace; homeberry-sync and homeberry-hub (MIT OR Apache-2.0) are published as open source."
lastVerifiedAt: "2026-12-08"
---

## Built for Real Households, Not Enterprise Teams

Most workspace software assumes you are running a software company. Homeberry starts from a quieter, more durable premise: families need a dependable place for recipes, packing lists, pediatrician notes, school forms, home maintenance logs, and shared daily checklists—and those records belong to the family, not a third-party SaaS database.

Homeberry keeps complexity out of the way. Open it on iPhone in the grocery aisle or on a Mac at the kitchen table and it behaves like a native Apple tool: fast launch, familiar typography, offline reliability, and zero account walls standing between you and your own notes.

## Local-First Architecture Without Friction

Underneath its calm interface sits a shared Rust document and storage layer paired with native Swift 6 interfaces across iPhone, iPad, and Mac:

- **SQLite on every device:** Stable block identities, revision guards, conflict preservation, and clean Markdown export mean your family's history is never trapped in a proprietary format.
- **Open-source E2EE CRDT sync:** Live collaboration across pages, Purchase Lists, Tables, and live links is powered by our dual-licensed Rust [homeberry-sync](/open-works/homeberry-sync) workspace (`yrs` CRDT, `HBSYNC01` ChaCha20-Poly1305 envelopes, `#![forbid(unsafe_code)]`).
- **Self-hosted zero-knowledge Hub & blind relay:** Devices synchronize over local Wi-Fi, through the open-source single-binary [homeberry-hub](/open-works/homeberry-hub) running on hardware you control (Mac mini, Raspberry Pi, NAS, or Docker) with encrypted backups and zero plaintext access, or remotely via [homeberry-relay](https://github.com/homeberry-app/homeberry-relay) (a stateless zero-knowledge blind TLS 1.3 relay).
- **Native Apple capabilities first:** Apple Vision OCR runs offline on-device; Calendar, Reminders, Share extensions, and Safari capture integrate directly with the operating system rather than duplicating it.
