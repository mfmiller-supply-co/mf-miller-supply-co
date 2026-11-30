# ADR 002: Cloudflare Pages Static Export as Initial Production Target

- **Status:** Accepted
- **Date:** 2026-11-30

## Context
M.F. Miller Supply Co.'s initial public website consists of canonical studio content, editorial essays, open-source documentation, and client-side Rust/WASM demonstrations. It has no user accounts, no server-side database, and no multi-tenant state.

## Decision
Target Cloudflare Pages via `output: "export"` emitting `apps/web/out/`. Enforce security headers and CDN cache policies via `apps/web/public/_headers`. Defer Cloudflare Workers, D1, R2, and KV until a verified product requirement demands server-side execution.

## Consequences
- Near-zero operating cost, deterministic builds, and global CDN latency.
- Forces strict discipline: no accidental request-time APIs, server cookies, or hidden backend dependencies.
- `images: { unoptimized: true }` is explicitly configured to align with static export semantics.
