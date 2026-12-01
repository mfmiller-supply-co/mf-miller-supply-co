---
id: "local-first-sync"
slug: "local-first-sync"
title: "Local-First Sync & Conflict Simulator"
subtitle: "Lamport logical clocks, field-level auto-merge, and non-destructive conflict preservation across offline household devices in Rust & WebAssembly."
summary: "Simulate two offline devices editing a shared household list, inspect causal outboxes and FNV-1a state fingerprints, and observe how deterministic reconciliation converges without silently discarding family notes."
status: "published"
runtime: "rust-wasm"
demoKey: "local-first-sync"
featured: true
relatedProduct: "homeberry"
relatedOpenWorks:
  - "homeberry-sync"
  - "homeberry-hub"
relatedArticles:
  - "software-for-the-things-that-matter"
modelDisclaimer: "This Lab workbench runs an illustrative Lamport-clock and conflict-copy synchronization engine compiled from Rust to WebAssembly. Homeberry's full production yrs CRDT engine (supporting realtime pages, Purchase Lists, and Tables), HBSYNC01 ChaCha20-Poly1305 envelopes, and self-hosted server are open source in homeberry-sync and homeberry-hub."
sourceCrates:
  - "studio-demos"
  - "studio-wasm"
publishedAt: "2026-11-30"
lastVerifiedAt: "2026-11-30"
---

## Why Local-First Sync Cannot Rely on Wall Clocks

In a real household, two devices rarely agree on wall-clock time to the millisecond—and one of them is frequently offline in a basement, grocery aisle, or airplane seat. Relying on naive server timestamps risks silently overwriting a spouse's grocery update or losing a note written offline.

Instead, every operation in this simulator carries a monotonic **Lamport logical clock** $t$ and a replica identifier $r \in \{\text{iphone}, \text{mac}\}$. Whenever a replica generates a local operation, it increments its clock:

$$
t_{\text{local}}' = t_{\text{local}} + 1
$$

Whenever a replica receives a remote operation with timestamp $t_{\text{remote}}$, it advances its clock past both histories:

$$
t_{\text{local}}' = \max(t_{\text{local}}, t_{\text{remote}}) + 1
$$

## Three Outcomes When Devices Reconnect

1. **Disjoint block edits & additions:** Changes to separate blocks or newly added items merge automatically and sort deterministically by $(\text{createdLamport}, \text{blockId})$.
2. **Orthogonal field edits on the same block:** Text content and completion state carry independent field clocks. Checking off an item on Pocket iPhone while refining its wording on Kitchen Mac merges cleanly with zero conflict.
3. **Concurrent edits to the same text revision:** When both replicas rewrite the same block from the same base revision, a total order over $(t, r)$ selects the canonical text identically on both devices—while the losing revision is preserved inline as a **Conflict Copy** so nothing written by a family member is ever silently erased.

After reconciliation, both devices compute an FNV-1a 64-bit fingerprint over their canonical block state. Matching fingerprints confirm exact byte-for-byte convergence without a central coordinator.

To inspect Homeberry's production end-to-end encrypted `yrs` CRDT engine and self-hosted zero-knowledge server in Rust (`#![forbid(unsafe_code)]`), see [homeberry-sync](/open-works/homeberry-sync) and [homeberry-hub](/open-works/homeberry-hub).
