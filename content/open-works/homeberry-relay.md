---
id: "homeberry-relay"
slug: "homeberry-relay"
name: "homeberry-relay"
summary: "Stateless, zero-knowledge blind TLS 1.3 rendezvous relay (PRLY0001) in Rust enabling one-click away-from-home Homeberry Hub access with no VPN, dynamic DNS, or router port forwarding."
kind: "protocol"
status: "published"
lifecycleStatus: "published"
license: "MIT"
languages:
  - "Rust"
repositoryUrl: "https://github.com/homeberry-app/homeberry-sync/tree/main/crates/homeberry-relay"
documentationUrl: "https://github.com/homeberry-app/homeberry-sync/blob/main/crates/homeberry-relay/PROTOCOL.md"
parentProduct: "homeberry"
relatedExperiments:
  - "local-first-sync"
relatedArticles:
  - "blind-tls-relay-prly0001-in-rust"
  - "software-for-the-things-that-matter"
highlights:
  - "Blind outer TLS 1.3 rendezvous tunnel (PRLY0001) connecting an outbound household Homeberry Hub connector to authorized Homeberry clients without VPNs, dynamic DNS, or open router ports."
  - "Zero-knowledge transport: Homeberry runs its certificate-pinned inner Hub TLS session inside the tunnel—with all notes, presence, Family Map traffic, and backups end-to-end encrypted inside that."
  - "Stores only opaque route IDs and SHA-256 token hashes; never holds household decryption keys and never terminates inner Hub TLS."
  - "Lives under crates/homeberry-relay in homeberry-sync (package/binary prism-relay) and builds independently with Cargo with zero private, SQLite, or CRDT dependencies—supporting Docker, Railway, or static-config CLI mode."
lastVerifiedAt: "2026-12-18"
---

## Away-From-Home Hub Access Without Opening Your Router

Self-hosting a household server is straightforward on local Wi-Fi, but reaching it reliably from cellular networks usually forces families to configure router port forwarding, dynamic DNS, or a personal VPN. **Homeberry Relay** solves that with a minimal, auditable blind TLS 1.3 rendezvous tunnel (`PRLY0001`) paired with [homeberry-hub](/open-works/homeberry-hub).

## Zero-Knowledge Security Model

- **Double-wrapped encryption:** Homeberry Relay establishes a raw TCP + outer TLS 1.3 stream between an outbound household Hub connector and an authorized Homeberry client. Homeberry then runs its existing certificate-pinned Hub TLS session **inside** that stream, with all household pages, live presence, Family Map updates, and backups end-to-end encrypted inside the inner session.
- **No plaintext visibility:** The relay never holds decryption keys, never terminates inner Hub TLS, and cannot inspect or alter household content.
- **Hash-only route state:** Enrolling a Hub stores only an opaque route ID and SHA-256 token hashes—no accounts, document models, or private application dependencies.

## Self-Hosting & Verification

Run your own private relay with Docker from the [homeberry-sync](/open-works/homeberry-sync) repository root (or deploy directly to Railway with **Dockerfile Path** set to `crates/homeberry-relay/Dockerfile`):

```sh
git clone https://github.com/homeberry-app/homeberry-sync.git
cd homeberry-sync
docker build -f crates/homeberry-relay/Dockerfile -t homeberry-relay .
docker run -d --name homeberry-relay \
  -p 8080:8080 -p 8443:8443 \
  -v homeberry-relay-data:/data \
  -e RELAY_PUBLIC_HOST=relay.example.com \
  -e RELAY_PUBLIC_PORT=8443 \
  -e RELAY_ENROLLMENT_TOKEN=choose-a-strong-secret \
  homeberry-relay
```

Paste your relay's HTTPS URL and enrollment token directly into **Homeberry Hub → Settings → Remote Access**. Full wire bounds and threat model documentation live in [`PROTOCOL.md`](https://github.com/homeberry-app/homeberry-sync/blob/main/crates/homeberry-relay/PROTOCOL.md).
