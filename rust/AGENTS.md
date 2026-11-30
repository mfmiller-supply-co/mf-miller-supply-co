# Rust Workspace Agent Guide

- Rust Edition 2024. Keep `#![forbid(unsafe_code)]` in `studio-math`, `studio-geometry`, and `studio-demos`.
- All code in `rust/crates/*` compiles to public browser WebAssembly. Never import or copy proprietary product internals here.
- Keep numerical algorithms deterministic (explicit seeds via `DeterministicRng`) so native Rust tests and browser WASM produce identical outputs.
- Verify every change with:
  ```bash
  cargo fmt --manifest-path rust/Cargo.toml --all -- --check
  cargo clippy --manifest-path rust/Cargo.toml --workspace --all-targets -- -D warnings
  cargo test --manifest-path rust/Cargo.toml --workspace
  pnpm wasm:build
  ```
