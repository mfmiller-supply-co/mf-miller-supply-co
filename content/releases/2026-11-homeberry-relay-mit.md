---
id: "release-2026-11-homeberry-relay-mit"
slug: "homeberry-relay-open-source"
title: "Open-Sourced homeberry-relay Zero-Knowledge TLS Transport"
summary: "Published the standalone Rust TLS relay and outbound household connector for Homeberry under the MIT License."
status: "published"
version: "0.1.0"
date: "2026-11-22"
scope: "open-work"
productSlug: "homeberry"
openWorkSlug: "homeberry-relay"
highlights:
  - "Independently buildable Cargo crate requiring zero private Homeberry source or accounts."
  - "Preserves inner pinned household Hub TLS encryption end-to-end so the relay cannot decrypt household data."
  - "Enforces strict configuration validation, Unix file permissions, route isolation, and bounded resource limits."
externalUrl: "https://github.com/homeberry-app/homeberry-relay"
---

Privacy claims matter most when independent engineers can audit the transport layer directly. `homeberry-relay` is now publicly available and verifiable under the MIT License.
