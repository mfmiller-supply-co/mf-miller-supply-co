---
title: "Field Notes · M.F. Miller Supply Co."
description: "Engineering essays, design rationales, and systems architecture notes."
url: "https://mfmillersupplyco.com/field-notes"
updated: "2026-12-17"
---

# Field Notes

Engineering essays and technical architecture notes from M.F. Miller Supply Co..

## From Rough Chats to Shipped Software: How We Work With AI Without Losing Taste

- Published: 2026-12-17 · Category: `intelligence` · Reading time: 6 min
- URL: https://mfmillersupplyco.com/field-notes/from-rough-chats-to-shipped-software
- Tags: ai, workflow, studio, craft, independence

A plain-English look at how M.F. Miller Supply Co. uses conversational chatbots to shape rough ideas, turns them into crisp handoff briefs for coding agents, and relies on simple guardrails and a compact stack to keep software feeling authored.

## Running a One-Person Software Studio with Zero Trackers

- Published: 2026-12-17 · Category: `engineering` · Reading time: 10 min
- URL: https://mfmillersupplyco.com/field-notes/running-a-zero-tracker-software-studio
- Tags: architecture, privacy, cloudflare, web, independence, studio

An architectural walkthrough of M.F. Miller Supply Co.'s zero-tracker web and email stack: Next.js static export on Cloudflare Pages, self-hosted variable fonts, salted-hash D1 reactions, fail-closed Turnstile contact delivery, and isolated Proton Mail and Worker subdomains.

## Concentric-Reach Sync: Designing Graceful Shedding for Local-First Software

- Published: 2026-12-16 · Category: `engineering` · Reading time: 10 min
- URL: https://mfmillersupplyco.com/field-notes/concentric-reach-sync-architecture
- Tags: architecture, local-first, crdt, rust, cryptography, homeberry

A systems walkthrough of Homeberry's concentric-reach sync topology: four nested transport rings, zero-knowledge client-bridged multi-Hub failover, one unified DeviceStateSync command API, and single-scan device onboarding.

## Designing a Stateless Zero-Knowledge Blind TLS 1.3 Relay (PRLY0001) in Rust

- Published: 2026-12-08 · Category: `engineering` · Reading time: 4 min
- URL: https://mfmillersupplyco.com/field-notes/blind-tls-relay-prly0001-in-rust
- Tags: rust, cryptography, networking, homeberry, local-first

Why Homeberry Relay uses a fixed 73-byte preface over outer TLS 1.3 to splice raw bytes between an outbound Hub connector and a client—while keeping certificate-pinned inner TLS and end-to-end encryption strictly between household devices.

## Why We Built a Terminal-First CDP Browser Debugger Backed by SQLite

- Published: 2026-12-08 · Category: `engineering` · Reading time: 3 min
- URL: https://mfmillersupplyco.com/field-notes/terminal-first-cdp-debugging-with-sqlite
- Tags: rust, faro, devtools, sqlite, cli

How Faro separates browser control from observation persistence—streaming Chrome DevTools Protocol traffic into a local SQLite database so humans and MCP agents share one debugging substrate.

## Zero-Transcode Doorbell Cameras & Pure-Rust HomeKit HAP-IP in One Binary

- Published: 2026-12-08 · Category: `engineering` · Reading time: 4 min
- URL: https://mfmillersupplyco.com/field-notes/zero-transcode-cameras-and-hap-ip-in-one-binary
- Tags: rust, sentinel, video, homekit, self-hosting

Inside Sentinel's single-binary Rust architecture: shared per-camera fMP4 live hubs over WebSocket, HTTPS two-way RTP doorbell talkback, and a pure-Rust Apple HomeKit HAP-IP bridge running alongside SQLite WAL.

## Software for the Things That Matter

- Published: 2026-11-30 · Category: `independence` · Reading time: 2 min
- URL: https://mfmillersupplyco.com/field-notes/software-for-the-things-that-matter
- Tags: studio, independence, local-first, lehigh-valley

The premise behind M.F. Miller Supply Co.: independent ownership, native platforms first, open infrastructure where it helps everyone, and software designed to outlast hype cycles.

## Canonical Commands as Application Architecture

- Published: 2026-11-28 · Category: `engineering` · Reading time: 2 min
- URL: https://mfmillersupplyco.com/field-notes/canonical-commands-as-application-architecture
- Tags: architecture, commands, typescript, sentinel

How the canonical command registry pattern developed in Sentinel eliminates duplicated UI action logic, simplifies keyboard shortcuts, and produces machine-readable capability manifests automatically.

## Why Single-Number Golf Averages Lie

- Published: 2026-11-24 · Category: `engineering` · Reading time: 2 min
- URL: https://mfmillersupplyco.com/field-notes/why-golf-averages-lie
- Tags: statistics, dispersion, rust, wasm, golf

A mathematical look at two-dimensional golf shot patterns, covariance ellipses, and asymmetric hazards—backed by open-source math and an interactive Rust/WASM demonstration.
