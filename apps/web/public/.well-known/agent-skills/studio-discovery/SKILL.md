---
name: studio-discovery
description: Read M.F. Miller Supply Co. products, open-source works, Rust/WASM lab demos, and Field Notes efficiently via Markdown content negotiation and typed JSON registries.
---

# M.F. Miller Supply Co. — Agent Discovery Skill

## Preferred Access Patterns

1. **Markdown Content Negotiation (`Accept: text/markdown`):**
   Request any public route on `https://mfmillersupplyco.com` with `Accept: text/markdown` to receive clean, frontmatter-annotated Markdown with `Content-Type: text/markdown; charset=utf-8` and `x-markdown-tokens` metadata.
2. **Direct Markdown Endpoints:**
   Every page is also available directly with a `.md` suffix (e.g. `https://mfmillersupplyco.com/products/sentinel.md`) or under `/md/` (e.g. `https://mfmillersupplyco.com/md/index.md`).
3. **Whole-Site Context:**
   - Index: `https://mfmillersupplyco.com/llms.txt`
   - Complete compendium: `https://mfmillersupplyco.com/llms-full.txt`
4. **Structured JSON Registries:**
   - API Catalog (RFC 9727): `https://mfmillersupplyco.com/.well-known/api-catalog`
   - Company: `https://mfmillersupplyco.com/data/company.json`
   - Products: `https://mfmillersupplyco.com/data/products.json`
   - Open Works: `https://mfmillersupplyco.com/data/open-works.json`
   - Interactive Lab: `https://mfmillersupplyco.com/data/experiments.json`
   - Releases: `https://mfmillersupplyco.com/data/releases.json`
   - Command Capabilities: `https://mfmillersupplyco.com/data/capabilities.json`
   - Search Index: `https://mfmillersupplyco.com/data/search-index.json`
5. **In-Browser WebMCP (`navigator.modelContext`):**
   Browser agents with WebMCP support automatically receive typed tools mapped 1:1 from `@studio/commands` (navigation, product/article opening, theme/catalog toggles, and active lab actions) without scraping the DOM.

## Content Policy

`Content-Signal: search=yes, ai-input=yes, ai-train=no`
