# ADR 004: Canonical Command Architecture

- **Status:** Accepted
- **Date:** 2026-11-30

## Context
Adapted directly from Sentinel's `CommandRegistry` and `CommandBus`, application actions across header controls, mobile menus, keyboard shortcuts, the `Mod+K` command palette, and Lab toolbars must never diverge in implementation or availability rules.

## Decision
Define all meaningful actions once in `@studio/commands` (pure TypeScript, zero React dependency) with stable namespaced IDs, Zod input schemas, side-effect classifications, availability predicates, and default shortcut metadata. Bind keyboard shortcuts centrally through an isolated `@tanstack/react-hotkeys` adapter (`useStudioHotkeys.ts`). Export `/data/capabilities.json` automatically from the same registry during `pnpm content:build`.

## Consequences
- Single source of truth for behavior, shortcuts, discoverability, and machine-readable capabilities.
- If MCP or agent automation adapters are added later, they wrap the existing typed command contracts rather than duplicating application behavior.
