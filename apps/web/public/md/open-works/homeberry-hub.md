---
title: "homeberry-hub · Open Works"
description: "Self-hosted, zero-knowledge household sync, encrypted backups, and live presence hub for Homeberry in a single Rust binary."
url: "https://mfmillersupplyco.com/open-works/homeberry-hub"
updated: "2026-11-30"
---

# homeberry-hub

Self-hosted, zero-knowledge household sync, encrypted backups, and live presence hub for Homeberry in a single Rust binary.

- **Kind:** tool
- **License:** MIT OR Apache-2.0
- **Status:** published
- **Languages:** Rust
- **Repository:** https://github.com/homeberry-app/homeberry-hub
- **Related Product:** https://mfmillersupplyco.com/products/homeberry

---

## Self-Hosted Household Sync Without a Cloud Account

**Homeberry Hub** is the optional, self-hosted companion server for [Homeberry](/products/homeberry). Run it on a Mac mini, Raspberry Pi, NAS, or Linux box you control so your family's iPhone, iPad, and Mac devices stay in sync—without a Homeberry account or third-party cloud.

> **Zero-knowledge by design:** Homeberry Hub only ever stores and relays end-to-end encrypted blobs and ephemeral presence ciphertexts. It never holds your decryption keys and cannot read your pages, photos, lists, or locations.

## Architecture & Capabilities

- **Zero-Knowledge Sync Relay:** Powered by [homeberry-sync](/open-works/homeberry-sync), holding encrypted latest-state mailboxes with monotonic sequence guards, HKDF capability verification, and long-poll wakeups.
- **Live Presence:** Ephemeral 15-second TTL `PresenceHub` so family members see who is viewing or editing a shared page in real time without storing presence history.
- **Encrypted Household Backups:** Bounded, retention-managed encrypted recovery snapshots stored locally in SQLite.
- **Two Isolated Listeners:** A password-protected local admin dashboard (`127.0.0.1:8787` by default) for QR pairing, storage quotas, and SHA-256 verified updates, plus a certificate-pinned HTTPS device gateway (`0.0.0.0:8789`) for LAN or private tunnel (Tailscale / WireGuard) sync.

## Quickstart

Run via multi-arch Docker (`amd64` / `arm64`):

```sh
docker run -d \
  --name homeberry-hub \
  --restart unless-stopped \
  -p 127.0.0.1:8787:8787 \
  -p 8789:8789 \
  -v homeberry-hub-data:/data \
  ghcr.io/homeberry-app/homeberry-hub:latest
```

Or build and install directly from source on macOS (`launchd`) or Linux (`systemd`):

```sh
git clone https://github.com/homeberry-app/homeberry-hub.git
cd homeberry-hub
cargo build --release --locked
./target/release/homeberry-hub serve-household ./hub-data 127.0.0.1:8787
```
