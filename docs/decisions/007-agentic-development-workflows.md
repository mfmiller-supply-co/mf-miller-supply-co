# ADR 007: Agent-Oriented Repository Governance and Verification

- **Status:** Accepted
- **Date:** 2026-11-30

## Context
As an independent founder-operated studio, leverage comes from directing autonomous agents safely across isolated workstreams with fast, deterministic feedback loops.

## Decision
Establish root `AGENTS.md`, scoped subdirectory guidance (`rust/AGENTS.md`, `content/AGENTS.md`), explicit workspace package exports (`@studio/*`), deterministic scaffolding CLI commands (`pnpm content:new-*`), and a single top-level gate (`pnpm verify` + `pnpm test:e2e`) covering formatting, linting, type checking, Rust clippy/tests, content integrity, unit/integration tests, static export, and export verification.

## Consequences
- New agent sessions orient themselves in minutes with minimal conversational context.
- Every structural invariant (draft exclusion, command uniqueness, formatting, static export health) is machine-verified rather than left to convention.
