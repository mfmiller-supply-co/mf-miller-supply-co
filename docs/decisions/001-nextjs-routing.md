# ADR 001: Next.js App Router Owns Routing and Static Compilation

- **Status:** Accepted
- **Date:** 2026-11-30

## Context
The studio website requires SEO-ready static HTML, metadata, structured JSON-LD, nested editorial layouts, and React Server Components for content pages while supporting rich client-side islands (Command Palette, Rust/WASM Lab).

## Decision
Next.js 16 App Router owns all application routing, static route generation (`generateStaticParams`), metadata, and production bundling (`output: "export"`). We do not introduce TanStack Router or TanStack Start alongside Next.js, and we do not attempt to replace Next.js's internal production bundler with Vite or Rolldown.

## Consequences
- Zero competing router state or hydration conflicts.
- Content routes render complete static HTML readable without JavaScript.
- VoidZero tools (Oxlint, Oxfmt, Vitest) complement Next.js cleanly for linting, formatting, and testing without conflicting with its build pipeline.
