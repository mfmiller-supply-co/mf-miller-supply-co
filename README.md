<div align="center">
  <a href="https://mfmillersupplyco.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/readme-header-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./assets/readme-header-light.svg" />
      <img alt="M.F. Miller Supply Co. — Software for the things that matter." src="./assets/readme-header-dark.svg" width="920" />
    </picture>
  </a>

  <p>
    <a href="https://mfmillersupplyco.com"><img src="https://img.shields.io/badge/live-mfmillersupplyco.com-1b4330?style=flat-square" alt="Live site" /></a>
    <a href="https://github.com/mfmiller-supply-co/mf-miller-supply-co/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/mfmiller-supply-co/mf-miller-supply-co/ci.yml?branch=main&style=flat-square&label=CI" alt="CI Status" /></a>
    <img src="https://img.shields.io/badge/Next.js_16-Static_Export-0f1210?style=flat-square" alt="Next.js 16 Static Export" />
    <img src="https://img.shields.io/badge/Rust-WebAssembly-cf9754?style=flat-square" alt="Rust WebAssembly" />
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-314b3c?style=flat-square" alt="MIT License" /></a>
  </p>

  <p>
    <a href="https://mfmillersupplyco.com/products">Products</a> ·
    <a href="https://mfmillersupplyco.com/open-works">Open Works</a> ·
    <a href="https://mfmillersupplyco.com/lab">Interactive Rust/WASM Lab</a> ·
    <a href="https://mfmillersupplyco.com/field-notes">Field Notes</a> ·
    <a href="https://mfmillersupplyco.com/about">About</a>
  </p>
</div>

---

Public website, canonical content publishing platform, typed command architecture, and Rust/WebAssembly interactive laboratory for **M.F. Miller Supply Co.** — an independent, founder-operated software studio in Pennsylvania's Lehigh Valley.

Built with zero analytics scripts, zero tracking cookies, local-first search, and deterministic static output on Cloudflare Pages.

## Highlights

- **Bespoke Product Shelf & Hardware Artifacts:** Interactive catalog for [Homeberry](https://homeberry.app), [Dispersion](https://dispersion.mfmillersupplyco.com), and Sentinel with custom physical hardware artifacts, verified exhibits, and real scannable ISO-18004 QR plates.
- **Interactive Rust / WebAssembly Lab:** Real-time computational workbenches compiled from Rust (`wasm-bindgen` + `wasm-opt`) and executed locally inside a Web Worker — including the **Shot Dispersion Explorer** (bivariate Gaussian covariance ellipses, Gauss-Legendre integration, lateral aim optimizer) and the **Local-First Sync & Conflict Simulator** (Lamport clocks, orthogonal auto-merge, non-destructive conflict copies).
- **Canonical Command Bus (`⌘K`):** React-free command registry and local static search index powering keyboard shortcuts, navigation, theme/typography controls, and machine-readable `/data/capabilities.json`.
- **Deterministic Publishing Pipeline:** Zod-validated Markdown + KaTeX content compiler generating static JSON manifests, search index, 13 PNG Open Graph cards, RSS/Atom feeds, `sitemap.xml`, `robots.txt`, and `llms.txt` — with strict draft-exclusion checks.
- **Cloudflare Edge Correspondence API:** Static-first site paired with a minimal Cloudflare Pages Function (`/api/contact`) using Cloudflare Turnstile verification, D1 storage, and optional webhook dispatch.

## Repository Structure

| Path | Role |
| --- | --- |
| [`apps/web`](./apps/web) | Next.js 16 (App Router, `output: "export"`), React 19, Tailwind CSS v4, dark-first charcoal/pine/brass & warm-paper light themes |
| [`packages/contracts`](./packages/contracts) | Canonical Zod schemas and shared TypeScript contracts |
| [`packages/content`](./packages/content) | Markdown + KaTeX compiler, frontmatter validation, and cross-reference integrity checks |
| [`packages/commands`](./packages/commands) | React-free `CommandRegistry`, `CommandBus`, and capability manifest generator |
| [`packages/search`](./packages/search) | Deterministic local static search index builder and ranking engine |
| [`packages/ui`](./packages/ui) | Canonical maker's mark (`StudioMark`) and shared UI primitives |
| [`packages/wasm`](./packages/wasm) | Web Worker + Rust/WASM bridge with SHA-256 cache-busting build IDs |
| [`rust/crates/*`](./rust/crates) | Rust workspace (`studio-math`, `studio-geometry`, `studio-demos`, `studio-wasm`) |
| [`content`](./content) | Canonical Markdown & JSON records for products, open works, lab experiments, field notes, and releases |
| [`functions`](./functions) | Cloudflare Pages Function (`functions/api/contact.ts`) + D1 SQL migrations in [`migrations`](./migrations) |
| [`tooling`](./tooling) | Content build/validation CLI, OG card generator, WASM hash sync, and Cloudflare export verifier |

## Quick Start

### Prerequisites

- **Node.js** `>= 20.9` (Node 22+ recommended for Wrangler) and **pnpm** (`>= 10`)
- **Rust** stable with `wasm32-unknown-unknown` target (`rustup target add wasm32-unknown-unknown`)
- **wasm-pack** (`cargo install wasm-pack` or `brew install wasm-pack`)

### Local Development

```bash
pnpm install
pnpm wasm:build
pnpm content:build
pnpm dev
```

### Verification & E2E Tests

Every commit is expected to pass the full formatting, lint, TypeScript, Rust, content, unit test, build, export, and Playwright E2E gate:

```bash
pnpm verify
pnpm test:e2e
```

## Production Build & Deployment

Static assets export to `apps/web/out/` and deploy to Cloudflare Pages alongside `functions/api/contact.ts`:

```bash
NEXT_PUBLIC_SITE_URL=https://mfmillersupplyco.com \
NEXT_PUBLIC_TURNSTILE_SITEKEY=<your-turnstile-sitekey> \
pnpm build:full

pnpm deploy:check
npx wrangler@latest pages deploy apps/web/out --project-name mf-miller-supply-co --branch main
```

See [docs/deployment/cloudflare-pages.md](./docs/deployment/cloudflare-pages.md) for D1 migrations, Turnstile secrets, and custom domain configuration.

## Documentation

- [AGENTS.md](./AGENTS.md) — Engineering invariants, package boundaries, and verification contracts
- [docs/architecture/overview.md](./docs/architecture/overview.md) — System architecture and extension workflows
- [docs/design-system/overview.md](./docs/design-system/overview.md) — Palette, typography, maker's mark, and accessibility
- [docs/decisions/](./docs/decisions/) — Architecture Decision Records (ADRs 001–007)

## License

Code in this repository is licensed under the [MIT License](./LICENSE).  
M.F. Miller Supply Co. brand marks, product names, and editorial prose remain the property of M.F. Miller Supply Co.
