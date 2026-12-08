---
id: "zero-transcode-cameras-and-hap-ip-in-one-binary"
slug: "zero-transcode-cameras-and-hap-ip-in-one-binary"
title: "Zero-Transcode Doorbell Cameras & Pure-Rust HomeKit HAP-IP in One Binary"
subtitle: "How Sentinel streams live H.264/AAC cameras, two-way RTP doorbell audio, and an Apple HomeKit bridge without burning CPU or splitting into a dozen containers."
summary: "Inside Sentinel's single-binary Rust architecture: shared per-camera fMP4 live hubs over WebSocket, HTTPS two-way RTP doorbell talkback, and a pure-Rust Apple HomeKit HAP-IP bridge running alongside SQLite WAL."
status: "published"
category: "engineering"
tags:
  - "rust"
  - "sentinel"
  - "video"
  - "homekit"
  - "self-hosting"
author: "Matt Miller"
publishedAt: "2026-12-08"
relatedProducts:
  - "sentinel"
relatedOpenWorks:
  - "sentinel"
relatedExperiments: []
featured: true
---

## The Multi-Container Tax on Self-Hosted Homes

Most self-hosted smart-home stacks start simple and end up looking like a miniature cloud region: one container for an automation hub, a second for camera transcoding, a third for a HomeKit bridge, a fourth for a reverse proxy, and a fifth for a database. Every upgrade breaks an integration boundary, and the moment two people open the front doorbell feed at the same time, the host CPU spikes to 100% re-encoding H.264 frames that were already H.264 when they left the camera.

When building [Sentinel](/products/sentinel) ([mfmiller-supply-co/sentinel](/open-works/sentinel)), we treated single-binary operational restraint as a hard architectural requirement: one compiled Rust 2024 executable, bundled SQLite in WAL mode, an embedded React 19 SPA, zero external databases, and zero unnecessary video transcoding.

```text
Camera RTSPS (H.264 + AAC)
   │
   ▼
Shared Per-Camera fMP4 Hub (-c:v copy, 1 upstream ingest per camera)
   ├──▶ WebSocket fMP4 Stream ──▶ Safari ManagedMediaSource / MSE (iPhone, iPad, Desktop)
   ├──▶ SWR RAM Snapshot Cache ──▶ Sub-50ms thumbnail / dashboard cards
   └──▶ crates/homekit (HAP-IP + SRP-6a + Ed25519 + mDNS) ──▶ Apple Home app
```

## One Shared fMP4 Hub Per Camera (`-c:v copy`)

The most common mistake in browser camera viewers is spawning a fresh transcode pipeline for every connected browser tab. On a small fanless Linux box or Mac mini, transcoding two 4K doorbell streams can saturate the machine and add seconds of latency right when someone is standing at the front door.

Instead, Sentinel's `crates/api` and `crates/integration-protect` run a **shared per-camera fMP4 hub**:

1. **Copy, don't re-encode:** Upstream camera streams already carry H.264 video and AAC audio. Repackaging the stream into fragmented MP4 (`-c:v copy`) preserves original quality while dropping CPU overhead to a rounding error.
2. **Fan-out from a single ingest:** If an iPhone, an iPad wall tablet, and a desktop browser all open the driveway camera simultaneously, Sentinel maintains one upstream connection and fans out the fragmented initialization segment and media chunks over WebSocket.
3. **Hardware decoding in the browser:** Feeding fragmented MP4 directly into Safari's `ManagedMediaSource` (and standard `MediaSource` on desktop browsers) hands decoding straight to Apple Silicon / GPU video blocks—delivering smooth live playback, Picture-in-Picture, and timeline scrubbing without WebRTC relay infrastructure.
4. **SWR RAM snapshot cache:** Dashboard camera tiles pull from an in-memory stale-while-revalidate snapshot cache warmed in the background by `crates/runtime`, so opening the app never stalls waiting on cold camera round-trips.

## Two-Way Doorbell Talkback Without Vendor Clouds

Viewing a doorbell camera locally is only half the job; answering it from an iPhone requires reliable two-way audio. Sentinel pairs the live WebSocket fMP4 video feed with an HTTPS microphone capture bar in the browser that streams live audio back through the Rust server and out to the doorbell over RTP—alongside UniFi Protect OLED LCD screen messages, Neural TTS announcements, and Range-streamed MP4 event clips.

Because modern browsers restrict microphone access to secure contexts, running Sentinel behind local HTTPS (or privately over Tailscale Serve `wss://`) unlocks two-way talkback and installable iOS PWA support without opening a single router port to the public internet.

## Pure-Rust Apple HomeKit Bridging (`crates/homekit`)

Even households that love a dedicated dashboard still use Apple Home, Siri, and iOS Control Center every day. Rather than asking users to install a separate Node.js bridge process and keep two device registries in sync, Sentinel embeds a **pure-Rust HAP-IP bridge** directly in `crates/homekit`:

- **Cryptographic pairing in-process:** Implements HomeKit Accessory Protocol over IP with SRP-6a pairing verification, Ed25519 long-term identity keys, encrypted session transport, and mDNS service advertisement.
- **One source of truth:** Non-native LAN devices managed by Sentinel—such as UniFi Protect cameras, sensors, and local adapters—publish straight into Apple Home from the same domain model and event bus (`crates/core`) that drives the web UI, CLI, and MCP server.
- **No cloud round-trips for climate either:** The same local HAP-IP discipline works in reverse for Ecobee thermostats, allowing Sentinel to control heating, cooling, and room sensors locally over LAN with zero Ecobee cloud dependency.

## Why Crate Boundaries Matter Inside a Single Binary

Packing a camera hub, a HomeKit bridge, a deterministic automation engine (`crates/automation`), an interactive Three.js PBR 3D digital twin (`.stwin`), and an MCP server into one binary only stays maintainable if dependencies point strictly inward:

- `crates/core` knows nothing about Axum, Diesel, or vendor HTTP payloads.
- `crates/storage` owns bundled SQLite WAL migrations and ChaCha20-Poly1305 encryption for local device credentials.
- `crates/application` owns canonical commands so a light toggle, circuit check, or doorbell broadcast executes identically whether triggered by a tap, a Flow Studio rule, a CLI command, or a scoped MCP token.

The operational payoff is quiet and durable: one binary to upgrade, one encrypted SQLite file to back up to your NAS, and a home control plane that keeps working when the internet goes out.
