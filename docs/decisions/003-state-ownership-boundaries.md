# ADR 003: Explicit State Ownership Boundaries

- **Status:** Accepted
- **Date:** 2026-11-30

## Context
Mixing server data, URL state, form controls, transient UI dialogs, and local preferences in a single global store creates brittle hydration bugs and duplicated truth.

## Decision
Enforce seven non-overlapping state owners:
1. **URL**: Routes, slugs, and shareable Lab scenario query parameters.
2. **TanStack Query**: Async `/data/search-index.json` fetches and Rust/WASM Web Worker computations.
3. **Zustand (`preferences-store.ts`)**: Versioned (`v1`), persisted visitor preferences only (`theme`, `readingWidth`, `fontScale`, `reducedMotion`, `recentCommandIds`, `bookmarkedArticleSlugs`, `shortcutOverrides`, `labPreset`).
4. **TanStack Form**: Structured interactive forms (Lab controls).
5. **React State**: Transient component state (open dialogs, raw input text).
6. **Content Registry (`content/`)**: Canonical published studio information.
7. **Rust/WASM (`rust/crates/*`)**: Substantive mathematical and geometric logic.

## Consequences
- Clean migration path for persisted client state via `migratePersistedPreferences`.
- Pre-paint theme initialization script avoids FOUC without server cookies.
