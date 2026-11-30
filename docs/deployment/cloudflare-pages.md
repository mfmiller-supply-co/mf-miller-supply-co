# Cloudflare Pages Deployment Guide

M.F. Miller Supply Co. deploys as a pure static export (`apps/web/out`) on **Cloudflare Pages** with zero origin servers, zero application databases, and predictable CDN caching.

## Build Configuration (Cloudflare Pages Dashboard / Git Integration)

| Setting | Value |
| :--- | :--- |
| **Production branch** | `main` |
| **Preview deployments** | Enabled for pull requests and non-`main` branches |
| **Build command** | `pnpm wasm:build && pnpm build && pnpm deploy:check` (or `pnpm build && pnpm deploy:check` if pre-built WASM artifacts are committed) |
| **Build output directory** | `apps/web/out` |
| **Node version** | `20` or `22` (`NODE_VERSION=22`) |
| **Package manager** | `pnpm` (Corepack enabled) |

### Environment Variables

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Optional (defaults to `https://mfmillersupply.com`) | Canonical URL origin used for sitemap, RSS/Atom feeds, Open Graph metadata, and public JSON manifests. On preview deployments, set to the Pages preview URL if desired. |

No private secrets or server-side credentials are required for building or serving the site.

## Security & Cache Headers

Static headers are configured in [`apps/web/public/_headers`](../../apps/web/public/_headers) and copied verbatim into `apps/web/out/_headers`:

- Enforces `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and a strict `Content-Security-Policy` allowing `'wasm-unsafe-eval'` and `blob:` Web Workers for the Rust/WASM Lab with zero third-party script origins.
- Immutable 1-year caching for `/_next/static/*`.
- Long-lived stale-while-revalidate caching for `/wasm/*` and `/data/*`.
- Explicit XML content types for `/feed.xml` and `/atom.xml`.

## Direct CLI Preview Deployment (Optional)

When authorized Cloudflare credentials and a Pages project exist:

```bash
pnpm build:full
pnpm deploy:check
npx wrangler pages deploy apps/web/out --project-name mf-miller-supply-co
```

## Future Dynamic Capabilities

Do not add Cloudflare Workers, D1, R2, or KV unless a concrete product need emerges. If request-time rendering becomes genuinely necessary later, evaluate Cloudflare's recommended Next.js Workers adapter while preserving `@studio/*` package boundaries unchanged.
