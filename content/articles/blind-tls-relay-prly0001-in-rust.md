---
id: "blind-tls-relay-prly0001-in-rust"
slug: "blind-tls-relay-prly0001-in-rust"
title: "Designing a Stateless Zero-Knowledge Blind TLS 1.3 Relay (PRLY0001) in Rust"
subtitle: "Enabling one-click away-from-home Homeberry Hub sync without router port forwarding, dynamic DNS, VPNs, or giving a server plaintext visibility."
summary: "Why Homeberry Relay uses a fixed 73-byte preface over outer TLS 1.3 to splice raw bytes between an outbound Hub connector and a client—while keeping certificate-pinned inner TLS and end-to-end encryption strictly between household devices."
status: "published"
category: "engineering"
tags:
  - "rust"
  - "cryptography"
  - "networking"
  - "homeberry"
  - "local-first"
author: "Matt Miller"
publishedAt: "2026-12-08"
relatedProducts:
  - "homeberry"
relatedOpenWorks:
  - "homeberry-relay"
  - "homeberry-hub"
  - "homeberry-sync"
relatedExperiments:
  - "local-first-sync"
featured: true
---

## The Last-Mile Problem of Self-Hosted Software

Running a self-hosted household server like [homeberry-hub](/open-works/homeberry-hub) on local Wi-Fi is effortless: Bonjour/mDNS discovers the binary automatically, a QR scan pins its self-signed TLS certificate, and every family device syncs over LAN.

The friction begins the moment someone leaves the house and opens their grocery list on cellular data. Traditionally, self-hosted apps hand families three bad choices:

1. **Port forwarding + dynamic DNS** — brittle on residential ISPs (especially CGNAT) and unsafe to ask non-technical households to maintain.
2. **A full-device VPN** — reliable for engineers, but disruptive when another family member just wants their iPhone to sync checklists without managing VPN profiles.
3. **A traditional cloud backend** — easy to use, but usually terminates TLS on a third-party server that can inspect or index household data.

[Homeberry Relay](/open-works/homeberry-relay) (`PRLY0001`) is our fourth option: a tiny, open-source (MIT) Rust binary that acts as a **blind TLS 1.3 rendezvous switch**. It lets a household Hub open an outbound connection to a relay so authorized devices can reach it from anywhere in one click—without ever letting the relay terminate inner Hub TLS or decrypt a single byte of household state.

## Double-Wrapped Transport: Why the Relay Cannot Read Anything

```text
Homeberry Client (iPhone on LTE)                     Household Homeberry Hub (behind NAT)
  │                                                                         │
  ├── Outer TLS 1.3 ──▶ [ 73-byte PRLY0001 preface ] ◀── Outer TLS 1.3 ────┤
  │                              │                                          │
  │                     Blind Byte Splice (16 KiB buf)                      │
  │                              │                                          │
  ╞════════════ Inner Certificate-Pinned Hub TLS 1.3 Session ═══════════════╡
  ╞═══════════════ HBSYNC01 ChaCha20-Poly1305 E2EE Payloads ════════════════╡
```

Every connection carries **two nested layers of TLS plus application-layer encryption**:

1. **Outer TLS 1.3:** Protects the 73-byte rendezvous preface between each endpoint and the relay.
2. **Inner certificate-pinned Hub TLS:** Immediately after the relay splices the two sockets, Homeberry performs its exact same pinned TLS handshake directly against the household Hub, validating the Hub's saved hostname and exact leaf certificate.
3. **End-to-end encrypted payloads:** Inside that inner TLS session, [homeberry-sync](/open-works/homeberry-sync) transfers `HBSYNC01` ChaCha20-Poly1305 envelopes whose keys never leave household devices.

Even a completely compromised relay server cannot impersonate a household Hub, read pages, inspect live presence, or inject forged writes. A relay capability token authorizes *rendezvous only*—never Hub access.

## The Exact 73-Byte Wire Preface (`PRLY0001`)

We deliberately avoided HTTP upgrades, WebSockets, JSON headers, or discovery protocols on the data path. Keeping the wire framing tiny shrinks the attack surface and makes the entire protocol auditable in one sitting:

| Offset | Length | Field |
| :--- | :--- | :--- |
| `0` | `8` bytes | ASCII magic & version `PRLY0001` |
| `8` | `1` byte | Role: Hub connector (`1`) or client (`2`) |
| `9` | `32` bytes | Raw opaque route identifier |
| `41` | `32` bytes | Raw role capability secret |

When a socket connects over outer TLS 1.3, the relay reads those exact 73 bytes within a strict 5-second deadline, looks up the route, and **constant-time compares** `SHA-256(capability)` against the stored hash for that role. Invalid magic, unknown routes, bad roles, or mismatched hashes simply close the socket with zero descriptive error messages.

From there, the entire rendezvous state machine fits in three single-byte signals:

- **Hub connector flow:** The relay sends `1` (`READY`) and parks the waiting connector. When a client arrives for the same route, the relay sends `2` (`MATCHED`). The connector opens its fixed local Hub address (never client-supplied—zero SSRF surface) and replies `1` only after the local TCP connect succeeds.
- **Client flow:** After sending its 73-byte preface, the client waits for `1` (`READY`). If no connector is waiting, the relay sends `3` and closes cleanly.
- **Unframed forwarding:** Once `READY` is sent to the client, the relay switches into raw bidirectional byte forwarding with 16 KiB buffers and gets out of the way.

## Bounded by Default, Stateless by Design

A public or self-hosted relay must survive abusive traffic, stalled cellular links, and restarts without accumulating state or leaking memory. `PRLY0001` specifies explicit operational ceilings:

- **Connection & rate caps:** Hard limits on configured routes, global sockets, per-route connectors, and TLS admissions per second.
- **Strict deadlines:** 5-second TLS/preface/match deadlines, 30-second pending connector wait, 60-second aggregate inactivity timeout, 600-second maximum stream lifetime, and 128 MiB per-direction stream ceiling.
- **No delivery receipts:** If a stream hits a lifetime cap or the relay restarts, active sockets close and household durable state is completely unaffected. Connectors reconnect with capped exponential backoff plus jitter (up to 30 seconds), and Homeberry's CRDT sync layer preserves idempotency above the transport.

## Auditable Alone, Easy to Self-Host

`homeberry-relay` compiles independently with Cargo using zero Homeberry application code or private dependencies. Households can use one-click Away-from-Home Access out of the box, or spin up their own private relay in Docker or Railway in two minutes and paste its HTTPS URL into **Homeberry Hub → Settings → Remote Access**.

The full wire specification and threat model are open under MIT in [`homeberry-app/homeberry-sync` (`crates/homeberry-relay/PROTOCOL.md`)](https://github.com/homeberry-app/homeberry-sync/blob/main/crates/homeberry-relay/PROTOCOL.md).
