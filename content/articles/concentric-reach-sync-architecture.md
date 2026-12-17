---
id: "concentric-reach-sync-architecture"
slug: "concentric-reach-sync-architecture"
title: "Concentric-Reach Sync: Designing Graceful Shedding for Local-First Software"
subtitle: "How Homeberry expands outward from local SQLite and Rust CRDTs through Nearby LAN, zero-knowledge iCloud, and multi-Hub real-time coordination—and sheds any outer ring without losing state."
summary: "A systems walkthrough of Homeberry's concentric-reach sync topology: four nested transport rings, zero-knowledge client-bridged multi-Hub failover, one unified DeviceStateSync command API, and single-scan device onboarding."
status: "published"
category: "engineering"
tags:
  - "architecture"
  - "local-first"
  - "crdt"
  - "rust"
  - "cryptography"
  - "homeberry"
author: "Matt Miller"
publishedAt: "2026-12-16"
relatedProducts:
  - "homeberry"
relatedOpenWorks:
  - "homeberry-sync"
  - "homeberry-hub"
  - "homeberry-relay"
relatedExperiments:
  - "local-first-sync"
featured: true
---

## The False Choice in Sync Architecture

Most personal and family software forces an awkward binary. Either an app is strictly local—fast, private, and stranded on a single device—or it is cloud-native, meaning a hosted database sits at the center of every keystroke and an outage, expired subscription, or dead cellular zone turns the app into read-only glass.

Neither model fits how real households actually use their computers. On a single Tuesday, the same grocery list or family schedule might be edited on an iPhone in a basement with no signal, synced to a MacBook across the kitchen Wi-Fi, checked by a spouse on 5G across town, and backed up to a small computer running in a closet at home.

In [Homeberry](/products/homeberry), we stopped treating sync as a single transport choice and organized it as **concentric reach**: a self-sufficient local engine at the core surrounded by three progressively wider rings—**Nearby LAN**, **zero-knowledge iCloud**, and **Homeberry Hub(s)**. Each outer ring expands geographic reach and lowers latency, yet no outer ring is ever a prerequisite for the rings inside it. Pause a Cloud Hub, unplug a local server, or lose internet on a road trip, and traffic sheds cleanly inward without blocking edits or losing durable state.

<figure class="studio-diagram">
  <img
    src="/field-notes/concentric-reach-sync/architecture-dark.svg"
    alt="Homeberry Concentric-Reach Sync Architecture diagram showing Ring 0 Local Engine (SQLite WAL and yrs Rust CRDT), Ring 1 Nearby LAN (Bonjour and TLS-PSK), Ring 2 iCloud Zero-Knowledge Sync, Ring 3 Multi-Hub coordination between Self-Hosted Local Hub and Homeberry Cloud Hub, the unified DeviceStateSync command API, and one-scan onboarding."
    class="theme-img-dark"
    width="1600"
    height="1000"
    loading="eager"
  />
  <img
    src="/field-notes/concentric-reach-sync/architecture-light.svg"
    alt="Homeberry Concentric-Reach Sync Architecture diagram in archival light paper style showing Ring 0 Local Engine (SQLite WAL and yrs Rust CRDT), Ring 1 Nearby LAN (Bonjour and TLS-PSK), Ring 2 iCloud Zero-Knowledge Sync, Ring 3 Multi-Hub coordination between Self-Hosted Local Hub and Homeberry Cloud Hub, the unified DeviceStateSync command API, and one-scan onboarding."
    class="theme-img-light"
    width="1600"
    height="1000"
    loading="eager"
  />
  <figcaption>
    <strong>Figure 1 — Homeberry Concentric-Reach Sync Architecture.</strong>
    Each outer ring adds reach without becoming a single point of failure.
    Download:
    <a href="/field-notes/concentric-reach-sync/homeberry-concentric-reach-architecture.pdf" download>Vector PDF</a>
    ·
    <a href="/field-notes/concentric-reach-sync/architecture-dark.svg" download>Dark SVG</a>
    ·
    <a href="/field-notes/concentric-reach-sync/architecture-light.svg" download>Light SVG</a>.
  </figcaption>
</figure>

## Four Concentric Rings, One Local Source of Truth

Every ring speaks to the exact same local storage boundary, uses the same end-to-end encryption keys, and converges through the same Rust document and CRDT core ([homeberry-sync](/open-works/homeberry-sync)).

| Ring | Transport | Infrastructure Required | What It Adds |
| :--- | :--- | :--- | :--- |
| **Ring 0 · Core** | Local `SQLite (WAL)` + `yrs` CRDT + Keychain | None | Atomic offline editing, stable block IDs, exact Markdown recovery, conflict preservation |
| **Ring 1 · Nearby LAN** | Bonjour `NWBrowser` + mutual `TLS-PSK` | Local Wi-Fi / LAN only | Direct whole-workspace and shared-space sync plus `DeviceStateEnvelope` with zero internet |
| **Ring 2 · iCloud E2EE** | Client-side `AES-256-GCM` over CloudKit | Existing Apple Account | Asynchronous remote sync (`HBPrivateWorkspace`, `HBShared_*`, `ds_v1`), fallback beacons & presence |
| **Ring 3 · Homeberry Hub(s)** | Multiplexed WebSocket (`/v1/stream`) + `/v1/relay` | Self-hosted binary or Cloud Hub | `<25ms` live page updates, cursor presence, durable offline mailboxes, encrypted full backups |

### Ring 0: The Device Is Always a Complete Computer

On cold launch, Homeberry hydrates directly from local SQLite in `WAL` mode so background sync writes never stall UI reads. Every page carries stable document and block identities, revision guards, and a lossless raw Markdown representation alongside its `yrs` CRDT state.

One subtle failure mode in hybrid CRDT + snapshot systems is the **CRDT-to-replica seam**: if two devices independently seed a CRDT document or merge divergent snapshots, a `(client_id, clock)` collision in `yrs` can trigger `UpdateError::InvalidParent` and wedge incoming sync. Homeberry's Rust storage crate prevents this at both ends: `export_state_for_replica` validates exported CRDT bytes before writing them out (self-healing corrupted or oversized local `page_crdt` rows), and `merge_state_from_replica` validates incoming payloads strictly while recovering cleanly through actor-rotated state replacement if two valid histories collide on clock identity.

### Ring 1: Nearby LAN (Zero Infrastructure)

If two devices are on the same home Wi-Fi with no internet, no iCloud, and no Hub, they still converge directly. `NearbyChannel` discovers peers through Bonjour (`NWBrowser`) and establishes a mutually authenticated `TLS-PSK` session using the shared link key established during QR pairing.

In practice, iOS `NWConnection` state transitions can wedge if you attempt to reuse or `restart()` a failed socket, or if a pre-handshake client disconnects while a host listener is accepting an interactive QR transfer. Hardening this ring meant replacing `peer.restart()` with fresh discovery-and-connect retries on the client and allowing the host listener to drop aborted pre-`.ready` connections without tearing down the active session.

### Ring 2: Zero-Knowledge iCloud Sync

For households that want away-from-home sync without running a server, Homeberry encrypts records on-device with `AES-256-GCM` (`ICloudSyncCipher`) *before* handing them to CloudKit—storing opaque blobs inside `HBPrivateWorkspace` for own-device sync and `HBShared_*` zones for shared family spaces.

Apple's servers never see plaintext notes, saved places, or location coordinates. During one-scan own-device linking, the iCloud decryption key travels directly between devices over the SAS-verified `TLS-PSK` transfer so the second device enables Ring 2 automatically without manual recovery-key entry.

### Ring 3: Homeberry Hub(s) — Self-Hosted, Cloud, or Both

Adding a [Homeberry Hub](/open-works/homeberry-hub) (a single native Rust binary running on a Mac, Raspberry Pi, or Linux box—optionally reachable away from home via our blind TLS 1.3 [homeberry-relay](/field-notes/blind-tls-relay-prly0001-in-rust)) or an optional Homeberry Cloud Hub unlocks the outer ring:

- **Sub-25ms live collaboration** over a single multiplexed WebSocket (`/v1/stream`) carrying encrypted `pageReplica`/CRDT packets, live cursor presence, and ~120-byte `liveAck` receipts.
- **Durable encrypted mailboxes** (`/v1/relay/{channel}`) so edits made while another device is asleep wait as opaque ciphertext until the peer commits them to SQLite and explicitly acknowledges receipt.
- **Automated encrypted archive backups** (`/v1/backups`) using `.prismbackup` AES-256-GCM envelopes.

Because a Hub only ever sees 64-hex channel hashes, capability proofs, and ciphertext, running both a fast Local Hub at home and a Cloud Hub for 5G travel creates zero additional trust surface. It does, however, introduce a classic distributed-systems problem: **how do multiple Hubs stay coordinated?**

## How Multiple Hubs Converge Without Trusting Each Other

The tempting shortcut is server-to-server Hub replication. We deliberately rejected it. If a Local Hub and a Cloud Hub synchronized directly, one server would need credentials or decryption authority for the other, undermining the zero-knowledge boundary and creating a second control plane to configure.

Instead, **client devices serve as the zero-knowledge bridge between Hubs**. Making that bridge genuinely solid required closing four subtle multi-Hub bugs we caught by auditing every transport path end to end:

1. **Instant live affinity switching (`peerHubAffinity`):** When Device A is at home (connected to both Local Hub and Cloud Hub) and Device B leaves Wi-Fi onto 5G (connected only to Cloud Hub), Device A initially prefers Local Hub because it has lower measured latency. By attaching the source Hub's fingerprint to WebSocket `event` and `channel_updated` callbacks, Device A updates `peerHubAffinity[linkID]` on the very first inline `livePage`, `liveAck`, or `deviceState` frame arriving from Cloud Hub—routing subsequent durable relays straight to Cloud Hub without wasting an upload on Local Hub or waiting out a 1.5-second secondary mirror delay.
2. **Catch-up reconciliation on Hub resume (`needsMultiHubReconcile`):** If Hub B is paused or offline while edits flow over Hub A, normal fastest-first routing sees that Hub A already acknowledged the current workspace digest and stops without updating Hub B. Triggering a one-shot `mirrorAllHubs` reconciliation pass whenever a Hub becomes newly reachable, resumes from pause, or completes a WebSocket `resync` ensures Hub B catches up immediately instead of remaining stranded on a pre-pause snapshot.
3. **Eliminating single-Hub `break` split-brain on stateful feeds:** Family Map beacons, Apple Maps Co-Pilot route suggestions, mirrored device pins, and HTTP fallback presence originally broke out of their Hub loops as soon as the *first* Hub answered `200 OK`—even when Local Hub returned an empty or hours-old head while a spouse on 5G had just written a fresh pin to Cloud Hub. Writes now fan out across every reachable Hub (plus iCloud when enabled), reads poll every Hub with per-Hub watermarks (`hubFingerprint|linkID`), and a pure freshest-timestamp merge guarantees an older or expired beacon on Local Hub can never mask or erase a live beacon on Cloud Hub—while a newer explicit stop-sharing (`cleared: true`) still clears immediately.
4. **Full multi-Hub `DeviceState` convergence:** Lightweight preference and state envelopes (~200 bytes, digest-guarded per Hub so unchanged Hubs issue zero requests) are pulled from and fanned out to every reachable Hub during every pass, even when no page content changed.

## One Command API Across Every Ring (`DeviceStateSync`)

In an earlier Field Note, [Canonical Commands as Application Architecture](/field-notes/canonical-commands-as-application-architecture), we wrote about the quiet cost of scattering the same action across buttons, hotkeys, and palettes. Multi-transport sync suffers from the exact same entropy: if theme sync is wired into one place, Today layout into another, notification read state into a third, and Saved Places into a fourth, every new feature forgets at least one transport ring.

Homeberry solves this with a single versioned envelope (`DeviceStateEnvelope`), a central registry (`DeviceStateRegistry`), and one command entrypoint:

```swift
DeviceStateSync.shared.notifyLocalChange(slice: "savedPlaces")
```

Registering a feature slice once automatically wires it across all four delivery paths:

- **Ring 3 (Homeberry Hub):** Ephemeral WebSocket broadcast + digest-guarded durable `/v1/relay` channel (`deviceStateFor`).
- **Ring 2 (iCloud):** Client-encrypted `ds_v1` record in `HBPrivateWorkspace` (merging remote slices before upload and excluded from orphan pruning).
- **Ring 1 (Nearby LAN):** Carried inside `WorkspaceSyncExchange.Hello` during direct local exchanges.
- **Onboarding (Device Link):** Bundled inside `NearbyDeviceTransfer.Grant` on the initial QR scan.

Unknown slice keys from newer builds or another Apple platform (for instance, an iOS-only slice observed on macOS) are preserved in a bounded passthrough map so merging an envelope on Mac never strips iPhone state.

### Concrete Proof: Zero-Secret `hubPauseStates`

When we needed Hub pause/resume decisions to propagate reliably even if another device was asleep—or if *every* Hub was currently paused—we did not invent another ad-hoc sync loop. We registered a single slice: `hubPauseStates`.

Its payload maps each Hub's public SHA-256 fingerprint hash to `{ paused: Bool, updatedAt: Date }` with zero bearer tokens, endpoints, or recovery keys. Tapping **Pause Hub** on an iPhone calls `DeviceStateSync.shared.notifyLocalChange(slice: "hubPauseStates")`. From there, LWW timestamps carry that toggle across any remaining active Hub, iCloud `ds_v1`, Nearby LAN, and initial Device Link automatically.

## One-Scan Onboarding Without Leaking Live Credentials

A recurring trap in multi-device local-first apps is asking non-technical family members to re-pair every server, re-enable iCloud, and reconfigure every theme on a new iPad. The opposite trap is worse: exporting live Keychain bearer tokens across devices so revoking one lost device fails to isolate credentials.

Homeberry's `NearbyDeviceTransfer` avoids both traps in a single QR scan:

1. **SAS-verified `TLS-PSK` transfer:** The new device scans the QR code, confirms the short authentication string, and receives the encrypted workspace snapshot, `DeviceStateEnvelope`, and (when enabled) the iCloud decryption key.
2. **Fresh single-use Hub handoffs for *all* Hubs:** The main device asks every paired, non-revoked Hub—both active *and* paused—to mint a short-lived, single-use pairing code via `POST /v1/manage/pairing` and sends `{ pairingCode, isPaused, pauseUpdatedAt }`. Even a paused self-hosted [homeberry-hub](/open-works/homeberry-hub) allows `POST /v1/manage/pairing` and `/v1/pair` while keeping every sync, backup, and stream route locked behind `503 hub_paused`.
3. **Device-local tokens:** The new device redeems each single-use code to mint its *own* bearer token stored exclusively in its local Keychain (`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`) and preserves each Hub's pause state without accidentally resuming it.
4. **Ongoing roster sync:** If you add a new Hub months later, an encrypted `hubRoster` WebSocket channel lets already-linked devices advertise their known and manually disconnected fingerprints so the main device hands off only genuinely missing Hubs—always respecting explicit local disconnects.

## What Graceful Shedding Feels Like

Good sync architecture should be boring in daily life. When everything is online, two devices editing the same list converge in milliseconds over a Hub WebSocket with live cursor presence. Pause the Cloud Hub to test offline resilience, and traffic shifts to your Local Hub. Pause every Hub, and encrypted iCloud quietly takes over. Turn off Wi-Fi and cellular altogether, and SQLite + Rust CRDTs keep every checklist, note, and capture working locally until any ring becomes reachable again.

You can explore the CRDT convergence behavior directly in our interactive [Local-First Sync Lab](/lab/local-first-sync), inspect the open-source sync and Hub crates under [homeberry-sync](/open-works/homeberry-sync) and [homeberry-hub](/open-works/homeberry-hub), or read more about [Homeberry](/products/homeberry).
