---
id: "homeberry-relay"
slug: "homeberry-relay"
name: "homeberry-relay"
summary: "Standalone MIT-licensed Rust zero-knowledge TLS relay and outbound household connector for Homeberry."
kind: "protocol"
status: "published"
lifecycleStatus: "published"
license: "MIT"
languages:
  - "Rust"
repositoryUrl: "https://github.com/homeberry-app/homeberry-relay"
parentProduct: "homeberry"
relatedExperiments: []
relatedArticles:
  - "software-for-the-things-that-matter"
highlights:
  - "Independently buildable with Cargo with zero private application dependencies."
  - "Terminates only the outer transport TLS connection while preserving end-to-end pinned household TLS inside the tunnel."
  - "Fail-closed configuration validation, strict Unix file permission checks, route isolation, and bounded resource usage."
lastVerifiedAt: "2026-11-30"
---

## Zero-Knowledge Household Connectivity

Families running a self-hosted **Homeberry Hub** at home should not have to punch holes in their residential firewall or hand plaintext data to a cloud broker just to sync notes while traveling. `homeberry-relay` solves that single networking problem with a small, auditable, standalone Rust binary.

## Security Boundaries

- **Double-layered TLS:** The relay terminates only the outer transport session needed to pair an outbound household Hub connector with an authorized Homeberry client. The inner pinned Hub TLS session remains completely opaque to the relay.
- **Minimal trust surface:** Authorization, encrypted storage, and durable receipts remain exclusively on the household Hub.
- **Fail-closed operations:** Unknown configuration keys are rejected, configuration files are size-bounded and permission-checked (`chmod 600` on Unix), and automated tests verify route isolation, credential rejection, reconnect handling, and key rotation.

## Three Operations, One Binary

```sh
prism-relay serve /absolute/path/server.json
prism-relay connect /absolute/path/connector.json
prism-relay bridge /absolute/path/client.json
```

*(The compiled binary retains its `prism-relay` wire identifier for backwards compatibility with existing installations.)*
