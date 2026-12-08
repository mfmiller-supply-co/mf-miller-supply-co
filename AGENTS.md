# AGENTS.md — M.F. Miller Supply Co.

This repository contains the public website, canonical content registry, command platform, and Rust/WebAssembly interactive laboratory for **M.F. Miller Supply Co.** — an independent, founder-operated software studio based in the Lehigh Valley, Pennsylvania.

It is structured for **human-directed autonomous execution** across parallel agent sessions and worktrees. Read this document before making architectural or content changes.

---

## 1. Architectural Boundaries & Ownership

| Boundary | Path | Owns | Must Never Own |
| :--- | :--- | :--- | :--- |
| **Web Application** | `apps/web` | Next.js App Router pages, static export, React UI, client providers, semantic stylesheets | Canonical content parsing logic, duplicated math algorithms, direct raw `keydown` listeners |
| **Contracts** | `packages/contracts` | Canonical Zod schemas & TypeScript contracts for content, search, commands, and WASM payloads | Framework imports (`react`, `next`), file-system I/O |
| **Content** | `packages/content` | Markdown/KaTeX rendering, frontmatter validation, duplicate/cross-ref/draft checks | Next.js runtime APIs, client-side state |
| **Commands** | `packages/commands` | React-free canonical `CommandRegistry`, `CommandBus`, capability manifest exporter | React hooks, DOM globals, duplicated business logic |
| **Search** | `packages/search` | Deterministic static search index builder & client query scorer | External search services, network fetches |
| **UI Primitives** | `packages/ui` | Maker's mark (`StudioMark`), `cn()` class helper, shared brand atoms | Page-level data fetching |
| **WASM Bridge** | `packages/wasm` | Typed Web Worker + WASM loader, URL parameter serialization, default lab fixtures | Re-implemented production algorithms |
| **Rust Workspace** | `rust/crates/*` | `studio-math`, `studio-geometry`, `studio-demos` (`#![forbid(unsafe_code)]`), `studio-wasm` | Private/proprietary product internals |
| **Content Source** | `content/*` | Canonical studio JSON & Markdown documents (`company`, `products`, `open-works`, `experiments`, `articles`, `releases`) | Generated artifacts, private credentials, raw commit dumps |
| **Tooling** | `tooling/*` | Content validation/scaffolding/manifest CLI, export verifier, static preview server | Runtime web app dependencies |

Always import workspace packages through their public entrypoints (`@studio/*`). Never use deep relative imports into another package's internal files.

---

## 2. Explicit State Ownership Rules

Never duplicate state across these layers:

1. **URL**: Navigational routes, active slugs, shareable Lab scenario parameters (`?carry=...&aim=...`).
2. **TanStack Query**: Asynchronous loading & caching of `/data/search-index.json` and Rust/WASM Web Worker computations.
3. **Zustand (`apps/web/src/stores/preferences-store.ts`)**: Versioned (`version: 1`) persisted visitor preferences (`theme`, `readingWidth`, `fontScale`, `reducedMotion`, `recentCommandIds`, `bookmarkedArticleSlugs`, `shortcutOverrides`, `labPreset`). Never persist transient dialogs, loading flags, or stale query results.
4. **TanStack Form**: Structured interactive form state (e.g., Lab parameter controls).
5. **React State**: Transient presentation state (open dialogs, local filter input before debounce).
6. **Content Registry (`content/`)**: Canonical published studio information. Never hardcode duplicated product descriptions across components.
7. **Rust/WASM (`rust/crates/*`)**: Substantive computational domain logic.

---

## 3. Canonical Command & Shortcut Rules

- Every meaningful application action (`navigation.*`, `product.*`, `article.*`, `theme.*`, `preferences.*`, `shortcuts.*`, `demo.*`, `system.*`) MUST be declared once in `packages/commands/src/index.ts`.
- Header buttons, mobile actions, the `Mod+K` Command Palette, keyboard shortcuts, and Lab action buttons MUST delegate to `executeCommand(...)` via `CommandBus`.
- Keyboard shortcuts MUST flow exclusively through `apps/web/src/hooks/useStudioHotkeys.ts` (isolated adapter over `@tanstack/react-hotkeys`). Never attach ad-hoc global `window.addEventListener("keydown", ...)` handlers.
- Every keyboard shortcut displayed anywhere in rendered UI, prose, colophons, tooltips, or empty states MUST use the sculpted `<Kbd>` component (discrete physical keycaps with vector modifier glyphs) rather than plain text (`⌘K`, `Cmd+K`, `Alt+G`), and interactive shortcut badges, legends, and shortcut-modal triggers MUST be hidden on mobile viewports (`< md`).

---

## 4. Coding & Visual Conventions

- **TypeScript / JavaScript**: Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), **4-space indentation**, **semicolons**, double quotes — enforced by Oxfmt (`.oxfmtrc.json`) and Oxlint (`.oxlintrc.json`).
- **Rust**: Edition 2024, `#![forbid(unsafe_code)]` in `studio-math`, `studio-geometry`, and `studio-demos`. Formatted with `cargo fmt` and linted with `cargo clippy --workspace --all-targets -- -D warnings`.
- **Styling**: Tailwind CSS v4 + semantic custom properties (`apps/web/src/styles/tokens.css`, `themes.css`). Never hardcode brand hex values inside React components.
- **Editorial Discipline**: No generic SaaS gradients, glowing orbs, fabricated screenshots, fake traction metrics, or gratuitous AI buzzwords. Keep the site calm, authored, legible without JavaScript, and WCAG 2.2 AA compliant.
- **Dependency Restraint**: Do not add packages without a clear architectural responsibility. Do not introduce a server runtime, database, CMS, or third-party analytics tracker.

---

## 5. Content, Drafts & Publication Governance

- Use the deterministic content CLI for new entries:
  - `pnpm content:new-article --title "..."`
  - `pnpm content:new-release --title "..." --version "0.2.0"`
  - `pnpm content:new-product --title "..."`
  - `pnpm content:new-experiment --title "..."`
- All newly scaffolded entries default to `status: "draft"`.
- **Draft Isolation Invariant**: Draft documents MUST NEVER appear in production static exports (`apps/web/out`), `/data/search-index.json`, `/feed.xml`, `/atom.xml`, `/sitemap.xml`, `/llms.txt`, or public JSON manifests.
- Human judgment owns flipping `status: "draft"` to `status: "published"`, verifying public links, approving licensing boundaries, and deploying to production.

---

## 6. Security, Privacy & Intellectual Property

- Treat all browser-delivered WebAssembly binaries as publicly inspectable. Keep `rust/crates/*` strictly limited to public, appropriately licensed demonstration code.
- Never expose private repositories, household network details, internal IPs, credentials, family data, or unverified commercial claims.
- Do not register paid domains, alter DNS, or trigger remote production deployments without explicit human authorization.

---

## 7. Verification Commands

Run the full verification gate before considering any task complete:

```bash
pnpm verify
```

Individual verification commands:

```bash
pnpm format:check     # Oxfmt 4-space + semicolon check
pnpm lint             # Oxlint check
pnpm typecheck        # Workspace TypeScript strict typecheck
pnpm rust:verify      # cargo fmt --check + clippy -D warnings + cargo test
pnpm wasm:build       # Compile & wasm-opt studio-wasm -> apps/web/public/wasm/
pnpm content:validate # Validate schemas, duplicates, and cross-references
pnpm content:build    # Generate manifests, search index, feeds, sitemap, llms.txt
pnpm content:audit    # Audit internal links and required static assets
pnpm test             # Vitest unit & React integration tests
pnpm build            # Static Next.js export -> apps/web/out/
pnpm deploy:check     # Verify exported routes, zero draft leakage, artifact sizes
pnpm test:e2e         # Playwright browser verification against exported apps/web/out/
```

---

## 8. Architecture Decision Records

Document consequential architectural decisions in `docs/decisions/` following the existing numbered ADR sequence (`001`–`007`).
