# ADR 006: Rust and WebAssembly Computational Boundary

- **Status:** Accepted
- **Date:** 2026-11-30

## Context
Interactive demonstrations in the Lab should execute genuine numerical algorithms rather than simplified client-side stubs, without leaking proprietary product internals or bloating initial page loads.

## Decision
Maintain a dedicated Rust Cargo workspace (`rust/crates/studio-math`, `studio-geometry`, `studio-demos`, `studio-wasm`) with `#![forbid(unsafe_code)]` across all domain crates. Compile `studio-wasm` via `wasm-pack --target web --release` + `wasm-opt -Os` into `apps/web/public/wasm/`, lazily loaded inside a background Web Worker via `@studio/wasm` and TanStack Query. Keep public demonstration models explicitly separated from proprietary iOS/Rust production codebases.

## Consequences
- Zero WASM bytes loaded on content-only routes.
- Deterministic native/WASM parity verified by Rust unit tests and Playwright E2E checks against the exported production site.
- Publicly inspectable WASM respects IP boundaries by construction.
