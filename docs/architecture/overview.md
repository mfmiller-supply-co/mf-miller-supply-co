# System Architecture Overview

## High-Level Topology

```text
content/*.md + studio.json
        │
        ▼  (@studio/contracts + @studio/content + tooling/content/cli.ts)
apps/web/public/data/*.json, search-index.json, feed.xml, atom.xml, sitemap.xml, llms.txt
        │
        ▼  (Next.js 16 App Router static export)
apps/web/out/  ─────────────────────────────────────────► Cloudflare Pages CDN
        ▲
        │  (wasm-pack --target web + wasm-opt -Os)
rust/crates/{studio-math,studio-geometry,studio-demos,studio-wasm}
```

## How to Extend the Platform

### Add a Product
1. Run `pnpm content:new-product --title "Product Name"`.
2. Fill canonical frontmatter fields (`platforms`, `lifecycleStatus`, `features`, `licensing`, verified links).
3. Flip `status: "published"` after editorial review and run `pnpm verify`.
4. The homepage showcase, `/products`, `/products/[slug]`, `/data/products.json`, `/data/search-index.json`, and `/sitemap.xml` update automatically.

### Publish a Field Note
1. Run `pnpm content:new-article --title "Essay Title"`.
2. Author Markdown (with optional KaTeX `$...$` / `$$...$$` math and fenced code blocks).
3. Validate with `pnpm content:validate` while still `status: "draft"`.
4. Change `status: "published"` upon editorial approval and run `pnpm verify`.

### Register a Canonical Command
1. Add the command definition in `packages/commands/src/index.ts` with stable namespaced ID, Zod input schema (if needed), side-effect type, and optional default shortcut.
2. If the command uses a keyboard shortcut, bind it in `GlobalHotkeyBindings` inside `apps/web/src/providers/AppProviders.tsx` using `useStudioHotkey`.
3. Run `pnpm content:build` to regenerate `/data/capabilities.json` and `pnpm test` to verify registry invariants.

### Add a Rust/WASM Lab Demonstration
1. Implement pure mathematical/domain logic in `rust/crates/studio-math`, `studio-geometry`, and `studio-demos` with `#![forbid(unsafe_code)]` and unit tests.
2. Export a JSON-contract entrypoint in `rust/crates/studio-wasm`.
3. Add Zod input/output types in `packages/contracts` and worker wrapper methods in `packages/wasm`.
4. Register the experiment metadata in `content/experiments/<slug>.md` and wire the interactive UI under `apps/web/src/features/lab/`.
