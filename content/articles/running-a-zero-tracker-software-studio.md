---
id: "running-a-zero-tracker-software-studio"
slug: "running-a-zero-tracker-software-studio"
title: "Running a One-Person Software Studio with Zero Trackers"
subtitle: "How M.F. Miller Supply Co. pairs a static Cloudflare Pages export, self-hosted typography, stateless D1 reactions, and split-domain email—with zero analytics scripts, zero cookies, and zero SaaS embeds."
summary: "An architectural walkthrough of M.F. Miller Supply Co.'s zero-tracker web and email stack: Next.js static export on Cloudflare Pages, self-hosted variable fonts, salted-hash D1 reactions, fail-closed Turnstile contact delivery, and isolated Proton Mail and Worker subdomains."
status: "published"
category: "engineering"
tags:
  - "architecture"
  - "privacy"
  - "cloudflare"
  - "web"
  - "independence"
  - "studio"
author: "Matt Miller"
publishedAt: "2026-12-17"
relatedProducts: []
relatedOpenWorks: []
relatedExperiments: []
featured: false
---

## The Tracking Tax Nobody Asked For

Open the network tab on almost any modern software company's website and the same clutter scrolls past before a single paragraph finishes painting: an analytics collector, a session-replay script, a third-party font stylesheet, a consent banner to apologize for the cookies those scripts just dropped, and an embedded SaaS widget to handle a four-field contact form.

That clutter creates a false choice for an independent studio. Either you accept a tangle of third-party scripts and surveillance defaults as the cost of running a commercial site, or you retreat into a dead static brochure where readers cannot react to an article or send a reliable note without copying an address into a mail client.

At M.F. Miller Supply Co., we built around a different baseline: **zero trackers by construction, not by cookie banner**. Every page on this site ships as static HTML with self-hosted fonts and local-only browser preferences, backed by two narrow Cloudflare Pages Functions and a split-domain mail boundary so interactive feedback works cleanly without introducing accounts, cookies, or third-party trackers.

<figure class="studio-diagram">
  <img
    src="/field-notes/running-a-zero-tracker-software-studio/architecture-dark.svg"
    alt="M.F. Miller Supply Co. Zero-Tracker Studio Stack diagram showing the browser and Next.js static export with self-hosted fonts, minimal Cloudflare Pages Functions for Markdown negotiation, /api/reactions, and /api/contact, Cloudflare D1 storage, private Service Binding mailer, and split-domain email isolating Proton Mail on apex MX from outbound and triage subdomains."
    class="theme-img-dark"
    width="1600"
    height="960"
    loading="eager"
  />
  <img
    src="/field-notes/running-a-zero-tracker-software-studio/architecture-light.svg"
    alt="M.F. Miller Supply Co. Zero-Tracker Studio Stack diagram in archival light paper style showing the browser and Next.js static export with self-hosted fonts, minimal Cloudflare Pages Functions for Markdown negotiation, /api/reactions, and /api/contact, Cloudflare D1 storage, private Service Binding mailer, and split-domain email isolating Proton Mail on apex MX from outbound and triage subdomains."
    class="theme-img-light"
    width="1600"
    height="960"
    loading="eager"
  />
  <figcaption>
    <strong>Figure 1 — Zero-Tracker Studio Web and Mail Architecture.</strong>
    Static assets carry the site; edge functions run only for stateless reactions, contact delivery, and Markdown negotiation, while Proton Mail stays strictly isolated on the apex domain.
    Download:
    <a href="/field-notes/running-a-zero-tracker-software-studio/architecture-dark.svg" download>Dark SVG</a>
    ·
    <a href="/field-notes/running-a-zero-tracker-software-studio/architecture-light.svg" download>Light SVG</a>.
  </figcaption>
</figure>

## One Rule Per Layer

The easiest way to keep third-party telemetry out of a studio stack is to decide up front where every piece of state is allowed to live. Nothing crosses a boundary unless a specific user action requires it.

| Surface | Runtime | Persistence | External Requests |
| :--- | :--- | :--- | :--- |
| **Pages & Docs** | Static HTML (`apps/web/out`) | None | Zero |
| **Preferences** | Browser (`localStorage`) | Local device only | Zero |
| **Typography** | `@fontsource-variable/*` | Bundled static assets | Zero |
| **Reactions** | `functions/api/reactions.ts` | Cloudflare D1 (`CONTACT_DB`) | Zero |
| **Contact Form** | `functions/api/contact.ts` | Cloudflare D1 + Email Sending | Turnstile verification only |
| **Studio Mail** | Proton Mail + Worker subdomains | Encrypted mailbox | Apex MX untouched by Workers |

### Static Export, Self-Hosted Type, and Strict Headers

The public site builds with Next.js `output: "export"` (`trailingSlash: false`, `images: { unoptimized: true }`, `poweredByHeader: false`) into `apps/web/out`. Every product record, Field Note, changelog entry, RSS/Atom feed, and `/md/*.md` Markdown twin is generated at build time from Zod-validated Markdown files. There is no origin Node server to patch, no server-side session store, and every document remains readable if JavaScript is disabled.

Typography is bundled into the build through `@fontsource-variable/geist`, `@fontsource-variable/geist-mono`, and `@fontsource-variable/newsreader` in `apps/web/src/app/layout.tsx`. Browsers never open a connection to Google Fonts or an external font CDN. Visitor preferences—Dark or Light theme, 1897 Catalog mode, font scale, reading width, and article bookmarks—live strictly in `localStorage` under `mf-miller-supply.preferences`. A small synchronous pre-paint script in `<head>` reads that key before first paint so switching themes never flashes, and none of those settings ever touch a server.

The browser enforces that boundary on every request via `apps/web/public/_headers`:

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self' https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
Content-Signal: search=yes, ai-input=yes, ai-train=no
X-Trackers: 0
```

Even if a dependency tried to phone home to an analytics collector or load a remote font, the CSP blocks the connection outright. The only third-party origin permitted anywhere on the site is `challenges.cloudflare.com` for Turnstile verification on the contact form.

We also serve plain-text studio specifications directly from the same static export: `/preferences.txt` (our standing engineering and design baseline, now at `v1.3.0`) and `/brand.txt` (our color tokens, typography rules, and visual invariants). Both carry `X-Robots-Tag: noindex, nofollow, noarchive` so search engines skip them while humans and coding agents can fetch them verbatim. For regular pages, `functions/_middleware.ts` checks `Accept: text/markdown` and serves the pre-generated `/md/*.md` twin with `Vary: Accept` and an estimated `x-markdown-tokens` header.

### Cookie-Free Article Reactions in D1

Removing analytics does not mean removing every signal from readers. We wanted people reading Field Notes to be able to leave a quick reaction—`helpful`, `insightful`, `craft`, or `fire`—and toggle their selection back off on a return visit, without setting a cookie or asking anyone to sign in.

`functions/api/reactions.ts` implements this in a single Cloudflare Pages Function backed by one SQLite table in Cloudflare D1 (`CONTACT_DB`, bound to `mf-miller-supply-contact` in `wrangler.toml`):

```sql
CREATE TABLE IF NOT EXISTS article_reaction_votes (
    slug TEXT NOT NULL,
    reaction TEXT NOT NULL,
    voter_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (slug, reaction, voter_hash)
);
```

When a request arrives, the handler derives a stateless voter identifier by hashing the connecting IP with a server-side secret salt:

```ts
async function computeVoterHash(request: Request, env: Env): Promise<string> {
    const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
    const salt = env.CONTACT_HASH_SALT || "mf-miller-supply-co-v1";
    return sha256Hex(`${salt}:reactions:${clientIp}`);
}
```

No raw IP address is ever written to D1. The composite primary key `(slug, reaction, voter_hash)` makes `INSERT OR IGNORE` idempotent on `add` and lets `DELETE` cleanly reverse a vote on `remove`. Before touching SQLite, `onRequestPost` checks the `Origin` allowlist (`CONTACT_ALLOWED_ORIGINS`), requires `application/json`, caps payloads at `1_024` bytes, validates the slug and reaction key against strict allowlists, and enforces a `60`-per-hour rate limit per `voter_hash` (`429` with `Retry-After: 3600`). Every API response sets `Cache-Control: no-store`.

On the client, `ArticleReactions.tsx` uses TanStack Query with optimistic mutations in `onMutate` and automatic rollback in `onError`, so tapping a reaction updates immediately while reconciling with D1 in the background. On the Field Notes index, `FieldNotesBrowser.tsx` avoids an `N+1` fan-out by calling the batched endpoint `GET /api/reactions?slugs=...` (deduplicated and capped at `50` slugs in one `IN (...)` query).

### Contact Delivery Without Third-Party Form SaaS

A studio contact form has one job: deliver a human message reliably while rejecting automated spam, without handing visitor email addresses to a marketing CRM.

`functions/api/contact.ts` handles `POST /api/contact` through five explicit checks before storing anything:

1. **Origin and payload bounds:** Enforces `CONTACT_ALLOWED_ORIGINS`, `application/json`, and a `16_384`-byte maximum body size.
2. **Silent honeypot trap:** If the hidden `website` field is non-empty, the handler returns a synthetic `201` response immediately without writing to D1, giving bots no diagnostic signal to adapt around.
3. **Strict field validation:** Enforces length and format bounds on `name`, `email`, `topic`, and `message`.
4. **Fail-closed Turnstile verification:** When `TURNSTILE_SECRET` is configured, the handler verifies the token against Cloudflare's `siteverify` endpoint with a 10-second `AbortSignal.timeout`, requiring `success === true`, `action === "contact"`, and a hostname present in `TURNSTILE_HOSTNAMES` (or a preview `.pages.dev` host).
5. **Salted IP-hash rate limiting:** Limits submissions to `5` per hour per salted `SHA-256` hash via an indexed query on `contact_messages(ip_hash, created_at DESC)`.

Once accepted, the note is written durably to D1 (`contact_messages`) first—so an email outage can never lose a visitor's message—and then dispatched asynchronously via `context.waitUntil` over a private Cloudflare Service Binding (`CONTACT_MAILER`) to `mf-miller-contact-mailer`. That mailer Worker runs with `workers_dev = false` (no public HTTP route at all) and uses Cloudflare Email Sending to deliver the note to `hello@mfmillersupplyco.com` with `replyTo` set to the sender's address.

### Split-Domain Email Boundaries

One quiet operational rule prevents most solo-studio mail disasters: **never mix human inbox MX records with automated Worker email routing on the same hostname**.

We split email cleanly across domains:

- **Apex domain (`mfmillersupplyco.com`):** MX records belong strictly to Proton Mail, serving our consolidated studio address `hello@mfmillersupplyco.com`. No Cloudflare Worker or deploy script ever alters apex MX records.
- **Outbound transactional subdomain (`notify.mfmillersupplyco.com`):** Verified specifically for Cloudflare Email Sending (`contact@notify.mfmillersupplyco.com`), with its own SPF/DKIM posture isolated from the apex mailbox.
- **Inbound automated triage subdomain:** Kept on a dedicated subdomain separate from the apex domain, so automated inbound email parsing can evolve independently without risking a misrouted message to `hello@mfmillersupplyco.com`.

## Rejected Shortcuts and Real Failure Modes

The tempting shortcut on a one-person studio site is dropping in a "privacy-friendly" hosted analytics snippet and a managed form provider, telling yourself it only adds twenty kilobytes. We rejected both. Even lightweight hosted analytics adds an external runtime dependency, requires a longer privacy disclosure, and creates a dashboard that quietly nudges you to optimize for pageviews instead of the work itself. Building two small Pages Functions took less time than maintaining third-party integrations and keeps the entire path auditable in one repository.

Keeping the stack minimal still surfaced four concrete failure modes we had to catch and fix in code:

1. **Next.js App Router RSC `.txt` collision (`brand.txt` vs. `brand/__next._full.txt`):** Because we serve both a human interactive page at `/brand` and a plain-text guide at `/brand.txt`, Next.js's static export (`output: "export"`, `trailingSlash: false`) wrote its App Router React Server Component flight payload directly to `apps/web/out/brand.txt`—silently overwriting `apps/web/public/brand.txt`. Worse, starting in Next.js `16.5+`, the compiler stopped emitting a duplicate `out/brand/__next._full.txt` fallback. We fixed this with a three-part contract: `tooling/deployment/post-export.ts` copies the generated RSC payload to `apps/web/out/brand/__next._full.txt` before restoring `public/brand.txt` over `out/brand.txt`; `functions/_middleware.ts` checks `RSC: 1` on `/brand.txt` to route client-side Next.js navigations to `/brand/__next._full.txt`; and `tooling/deployment/verify-export.ts` fails the build if `out/brand.txt` ever starts with anything other than `# M.F. MILLER SUPPLY CO.` or contains `/_next/static/chunks/`.
2. **Cloudflare Pages `_headers` append semantics on `noindex` specs:** In Cloudflare Pages `_headers`, route-specific rules *append* headers rather than replacing matching headers inherited from `/*`. Putting `Content-Signal: search=no, ai-input=yes, ai-train=no` under `/preferences.txt` and `/brand.txt` without detaching first sent duplicate, contradictory `Content-Signal` headers to crawlers. Every non-indexed route now explicitly detaches the global header with `! Content-Signal` first, and `verify-export.ts` parses `_headers` on every build to enforce that rule mechanically.
3. **Direct Upload and Pages Functions propagation:** Our Cloudflare Pages project (`mfm-supply-co`) uses Direct Upload (`npx wrangler pages deploy apps/web/out --project-name=mfm-supply-co --branch=main`) rather than automatic Git-triggered builds. That gives us an explicit human approval gate before anything goes live, and it also means pushing to `main` alone never deploys—and running `wrangler pages deploy` from inside `apps/web` instead of the repository root would miss the root `functions/` directory and silently break `/api/reactions`, `/api/contact`, and `_middleware.ts`. Anchoring `wrangler.toml` at the repository root and running `pnpm deploy:check` before upload keeps static output, edge functions, draft isolation, and WASM SHA-256 build IDs verified together.
4. **The stateless voter-hash tradeoff behind shared NAT:** Deriving `voter_hash` from a salted `SHA-256` of `CF-Connecting-IP` avoids cookies, local user IDs, and raw IP storage, while still letting a reader see which reactions they toggled active. The deliberate tradeoff is that two people sharing the same office or café NAT map to the same `voter_hash`, and rotating `CONTACT_HASH_SALT` clears per-viewer active state while preserving aggregate counts in D1. For lightweight editorial feedback, accepting shared-NAT overlap is a far cleaner tradeoff than minting tracking cookies.

## What a Quiet Stack Feels Like

Running a one-person studio with zero trackers changes the texture of maintenance. There is no analytics dashboard open in a pinned tab, no consent-management banner to test across locales, no third-party font outage to debug, and no origin server waking you up for security patches. When we ship a change, a deterministic verification pipeline checks schema validity, draft isolation, header rules, WASM hashes, and export integrity in seconds before a single byte moves to Cloudflare's edge.

You can inspect our plain-English data disclosure on the [Privacy](/privacy) page, read the build and typography details in the [Colophon](/colophon), view our standing engineering specification at [`/preferences.txt`](/preferences.txt), or test the contact pipeline directly at [Contact](/contact). For how we structure the interactive client layer on top of this static export, see [Canonical Commands as Application Architecture](/field-notes/canonical-commands-as-application-architecture).
