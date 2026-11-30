# ADR 005: Repository-Owned Content Pipeline and Draft Isolation

- **Status:** Accepted
- **Date:** 2026-11-30

## Context
The website must serve as a durable, version-controlled publishing layer without introducing a headless CMS or external database, while enabling coding agents to draft releases and essays safely via Git.

## Decision
Store all canonical studio metadata in `content/company/studio.json` and Markdown + YAML frontmatter collections (`products`, `open-works`, `experiments`, `articles`, `releases`), validated strictly by `@studio/contracts` Zod schemas and `@studio/content` cross-reference checks. Every `status: "draft"` record is excluded at load time and verified absent from `apps/web/out/`, search index, RSS/Atom feeds, sitemap, and `llms.txt` by `pnpm deploy:check`.

## Consequences
- Content remains portable plain text readable outside Next.js.
- Agents can prepare draft content via `pnpm content:new-*` while human review explicitly governs publication.
