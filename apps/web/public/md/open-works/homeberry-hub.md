---
title: "homeberry-hub · Open Works"
description: "Self-hosted, zero-knowledge household sync, encrypted backups, live presence, and certificate-pinned dashboard for Homeberry in a single native executable (macOS, Linux/Raspberry Pi, Windows—no Docker required)."
url: "https://mfmillersupplyco.com/open-works/homeberry-hub"
updated: "2026-12-08"
---

# homeberry-hub

Self-hosted, zero-knowledge household sync, encrypted backups, live presence, and certificate-pinned dashboard for Homeberry in a single native executable (macOS, Linux/Raspberry Pi, Windows—no Docker required).

- **Kind:** tool
- **License:** MIT OR Apache-2.0
- **Status:** published
- **Languages:** Rust
- **Repository:** https://github.com/homeberry-app/homeberry-hub
- **Related Product:** https://mfmillersupplyco.com/products/homeberry

---

## Self-Hosted Household Sync in a Single Native Executable

**Homeberry Hub** is the optional, self-hosted companion server for [Homeberry](/products/homeberry). Run it on a Mac, Windows PC, Linux box, or Raspberry Pi so your family's iPhone, iPad, and Mac devices stay synchronized—without Docker, a Homeberry account, or third-party cloud. (Households that prefer not to run always-on hardware can alternatively pair Homeberry's optional zero-knowledge Cloud Hub using the exact same on-device encryption keys.)

> **Zero-knowledge by design:** Homeberry Hub only ever stores and relays end-to-end encrypted blobs and ephemeral presence ciphertexts. It never holds your decryption keys and cannot read your pages, photos, lists, or locations.

## Architecture & Capabilities

- **Zero-Knowledge Sync Relay:** Powered by [homeberry-sync](/open-works/homeberry-sync), holding encrypted latest-state mailboxes with monotonic sequence guards, HKDF capability verification, and long-poll wakeups.
- **In-App Hub Dashboard & LAN HTTPS PWA:** Pair automatically over Bonjour/mDNS and manage devices, storage quotas, retention, and backups directly inside Homeberry's certificate-pinned **in-app Hub Dashboard** or via the embedded local (`127.0.0.1:8787`) and LAN HTTPS (`0.0.0.0:8789`) PWA dashboard.
- **One-Click Away-from-Home Access:** Enable remote household sync in one click over [homeberry-relay](/open-works/homeberry-relay)—a stateless, open-source blind TLS 1.3 forwarding tunnel (`PRLY0001`) requiring no VPN, dynamic DNS, or router port forwarding (or point it at your own self-hosted relay).
- **One-Click SHA-256 Self-Updates & Synced Hub Pause:** Verify and apply signed release updates from [homeberry-hub-releases](https://github.com/homeberry-app/homeberry-hub-releases) with one click (or `homeberry-hub update`), and pause or resume Hub sync cleanly across paired household devices with **cross-device synced Hub pause**.
- **Live Presence & Encrypted Household Backups:** Ephemeral 15-second TTL `PresenceHub` for real-time page presence plus bounded, retention-managed encrypted recovery snapshots stored locally in SQLite.

## Quickstart (Native Executable — Recommended, No Docker Required)

### macOS (Menu Bar `.dmg` or One-Line CLI)

Download `Homeberry-Hub-macos-arm64.dmg` from [GitHub Releases](https://github.com/homeberry-app/homeberry-hub/releases/latest) and drag **Homeberry Hub.app** to Applications, or run the SHA-256-verified installer:

```sh
curl -fsSL https://github.com/homeberry-app/homeberry-hub/releases/latest/download/install.sh | sh
```

### Linux & Raspberry Pi (One-Line `systemd` Installer or `.deb`)

```sh
curl -fsSL https://github.com/homeberry-app/homeberry-hub/releases/latest/download/install.sh | sudo sh
```

Or install the Debian / Ubuntu / Raspberry Pi OS `.deb` package:

```sh
sudo apt install ./homeberry-hub_*_arm64.deb   # or amd64.deb
```

### Windows (PowerShell One-Liner)

```powershell
irm https://github.com/homeberry-app/homeberry-hub/releases/latest/download/install.ps1 | iex
```

### Alternative: Multi-Arch Docker or Build From Source

```sh
docker run -d \
  --name homeberry-hub \
  --restart unless-stopped \
  -p 127.0.0.1:8787:8787 \
  -p 8789:8789 \
  -v homeberry-hub-data:/data \
  ghcr.io/homeberry-app/homeberry-hub:latest
```

Or compile directly with Cargo:

```sh
git clone https://github.com/homeberry-app/homeberry-hub.git
cd homeberry-hub
cargo build --release --locked
./target/release/homeberry-hub install --open
```
