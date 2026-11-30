# M.F. Miller Supply Co.

**Software for the things that matter.**  
*An independent software studio building thoughtful, enduring tools for everyday life in the Lehigh Valley, Pennsylvania.*

This repository holds the public website, canonical content registry, typed command architecture, static publishing pipeline, and Rust/WebAssembly interactive Lab for **M.F. Miller Supply Co.**

## Architecture at a Glance

- **Web App (`apps/web`)**: Next.js 16 (App Router, `output: "export"`), React 19, strict TypeScript, Tailwind CSS v4, self-hosted variable fonts (Newsreader, Geist, Geist Mono), semantic warm-paper light and dark-workshop themes.
- **Workspace Packages (`packages/*`)**:
  - `@studio/contracts` — Canonical Zod schemas and TypeScript contracts.
  - `@studio/content` — Markdown + KaTeX compiler, frontmatter validation, and cross-reference integrity checks.
  - `@studio/commands` — React-free canonical `CommandRegistry`, `CommandBus`, and machine-readable capability manifest exporter.
  - `@studio/search` — Deterministic local static search index builder and scorer.
  - `@studio/ui` — Maker's mark (`StudioMark`) and shared styling helpers.
  - `@studio/wasm` — Web Worker + Rust WASM runtime bridge and URL scenario serializer.
- **Rust / WebAssembly Workspace (`rust/crates/*`)**:
  - `studio-math` — Correlated bivariate Gaussian PDF/CDF, analytical covariance eigendecomposition, 15-point Gauss-Legendre quadrature, SplitMix64 deterministic PRNG.
  - `studio-geometry` — 2D polygon validation, area, bounding box, and ray-cast point-in-polygon queries.
  - `studio-demos` — Shot Dispersion Explorer scenario solver, lateral aim sweep optimizer, and club strategy ranker.
  - `studio-wasm` — `wasm-bindgen` exports optimized via `wasm-opt -Os` into `apps/web/public/wasm/`.
- **Publishing Tooling (`tooling/*`)**: Deterministic validation, scaffolding, manifest/feed/sitemap generation, link auditing, and Cloudflare Pages export verification.

## Quick Start

### Prerequisites

- Node.js `>= 20.9.0` and `pnpm` (`>= 10`)
- Rust toolchain with `wasm32-unknown-unknown` target (`rustup target add wasm32-unknown-unknown`)
- `wasm-pack` (`brew install wasm-pack`)

### Local Development

```bash
pnpm install
pnpm wasm:build
pnpm content:build
pnpm dev
```

### Full Verification Gate

```bash
pnpm verify
pnpm test:e2e
```

## Documentation

- [AGENTS.md](AGENTS.md) — Agentic governance, architectural boundaries, and verification contracts.
- [docs/architecture/overview.md](docs/architecture/overview.md) — System boundaries, data flow, and extension workflows.
- [docs/design-system/overview.md](docs/design-system/overview.md) — Brand palette, typography, maker's mark, and accessibility standards.
- [docs/deployment/cloudflare-pages.md](docs/deployment/cloudflare-pages.md) — Static export deployment on Cloudflare Pages.
- [docs/decisions/](docs/decisions/) — Architecture Decision Records (ADRs 001–007).
