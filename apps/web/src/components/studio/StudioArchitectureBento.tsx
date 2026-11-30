"use client";

import { ArrowRight, Check, Terminal } from "lucide-react";
import Link from "next/link";
import { IsometricSyncVault, IsometricWasmStack } from "@/components/studio/IsometricPackages";
import { Kbd } from "@/components/ui/primitives";
import { useStudioCommands } from "@/providers/AppProviders";

const LIVE_COMMANDS = [
    {
        id: "search.open",
        label: "Open Command Palette & Local Search",
        shortcut: "⌘K",
        scope: "global",
    },
    {
        id: "navigation.lab",
        label: "Launch Rust / WebAssembly Bench",
        shortcut: "G L",
        scope: "nav",
    },
    {
        id: "theme.toggle",
        label: "Switch Charcoal / Archival Light",
        shortcut: "T",
        scope: "display",
    },
    {
        id: "shortcuts.open",
        label: "Inspect & Customize Keybindings",
        shortcut: "?",
        scope: "global",
    },
] as const;

/**
 * VoidZero-inspired 1px hairline 2×2 architectural bento grid pairing isometric 3D hardware
 * diagrams with live executable Command Bus telemetry and heritage studio specs.
 */
export function StudioArchitectureBento({ openWorksCount }: { openWorksCount: number }) {
    const { executeCommand } = useStudioCommands();

    return (
        <div className="heritage-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] lg:grid-cols-2">
            {/* Cell 1: Rust / WASM Crate Stack (VoidZero top-left inspired) */}
            <div className="heritage-cell group flex flex-col justify-between gap-6 p-6 sm:p-8">
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            SPEC 01 // COMPUTE CORE
                        </span>
                        <Link
                            href="/lab/shot-dispersion-explorer"
                            className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted transition-colors hover:text-accent"
                        >
                            Open Bench
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink">
                        Deterministic Rust &amp; WebAssembly
                    </h3>
                    <p className="max-w-md text-sm leading-relaxed text-ink-secondary">
                        Bivariate shot-dispersion integration, geometry, and CRDT reconciliation compiled once
                        from Rust and executed off-thread inside a browser Web Worker.
                    </p>
                </div>

                <div className="pt-2">
                    <IsometricWasmStack />
                </div>
            </div>

            {/* Cell 2: Local-First CRDT & E2E Vault (VoidZero bottom-left inspired) */}
            <div className="heritage-cell group flex flex-col justify-between gap-6 p-6 sm:p-8">
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            SPEC 02 // LOCAL-FIRST SYNC
                        </span>
                        <Link
                            href="/open-works/homeberry-sync"
                            className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted transition-colors hover:text-accent"
                        >
                            homeberry-sync
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink">
                        Zero-Knowledge E2E Sync Envelopes
                    </h3>
                    <p className="max-w-md text-sm leading-relaxed text-ink-secondary">
                        Devices own their local SQLite databases first. Optional sync encrypts{" "}
                        <code className="font-mono text-xs text-ink">yrs</code> CRDT payloads client-side with
                        HKDF-SHA256 and ChaCha20-Poly1305 before touching any relay.
                    </p>
                </div>

                <div className="pt-2">
                    <IsometricSyncVault />
                </div>
            </div>

            {/* Cell 3: Canonical Command Architecture (VoidZero bottom-right execution card inspired) */}
            <div className="heritage-cell flex flex-col justify-between gap-6 p-6 sm:p-8">
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            SPEC 03 // COMMAND BUS
                        </span>
                        <Link
                            href="/field-notes/canonical-commands-as-application-architecture"
                            className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted transition-colors hover:text-accent"
                        >
                            Read Field Note
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink">
                        One typed bus for UI, hotkeys &amp; search
                    </h3>
                    <p className="max-w-md text-sm leading-relaxed text-ink-secondary">
                        Every action on this site routes through one Zod-validated registry. Click any row
                        below to run it live right now.
                    </p>
                </div>

                <div className="space-y-2.5">
                    <div className="flex items-center justify-between rounded-lg border border-border bg-bg/90 px-3.5 py-2.5 font-mono text-xs">
                        <span className="inline-flex items-center gap-2 text-ink">
                            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-accent-soft text-accent">
                                <Check className="h-2.5 w-2.5" aria-hidden="true" />
                            </span>
                            studio-command-bus-verified
                        </span>
                        <span className="text-ink-muted">19 records</span>
                    </div>

                    <div className="overflow-hidden rounded-lg border border-border bg-bg/75 divide-y divide-border/80">
                        <div className="flex items-center justify-between px-3.5 py-2 font-mono text-[0.68rem] text-accent">
                            <span className="inline-flex items-center gap-1.5">
                                <Terminal className="h-3 w-3" aria-hidden="true" />
                                execute-canonical-command
                            </span>
                            <span className="text-ink-muted">live interactive</span>
                        </div>
                        {LIVE_COMMANDS.map((cmd) => (
                            <button
                                key={cmd.id}
                                type="button"
                                onClick={() => {
                                    void executeCommand(cmd.id);
                                }}
                                className="group flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-surface-subtle/70 cursor-pointer"
                            >
                                <span className="flex min-w-0 items-center gap-2.5">
                                    <Check
                                        className="h-3.5 w-3.5 shrink-0 text-accent/80 transition-transform group-hover:scale-110"
                                        aria-hidden="true"
                                    />
                                    <span className="truncate text-ink-secondary transition-colors group-hover:text-ink">
                                        {cmd.label}
                                    </span>
                                </span>
                                <Kbd className="shrink-0">{cmd.shortcut}</Kbd>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Cell 4: Heritage Supply Guarantee / Maker's Spec Plate */}
            <div className="heritage-cell flex flex-col justify-between gap-6 p-6 sm:p-8">
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            SPEC 04 // SUPPLY GUARANTEE
                        </span>
                        <Link
                            href="/principles"
                            className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted transition-colors hover:text-accent"
                        >
                            Principles
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink">
                        Packaged software built to outlast trends
                    </h3>
                    <p className="max-w-md text-sm leading-relaxed text-ink-secondary">
                        No mandatory cloud accounts, no dark patterns, and no artificial rent. Every product
                        ships as durable local software backed by open foundational libraries.
                    </p>
                </div>

                {/* Filson-inspired woven industrial specification table */}
                <div className="rounded-lg border border-border bg-bg/85 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-border pb-2.5 font-mono text-[0.68rem] uppercase tracking-[0.14em]">
                        <span className="text-ink">M.F. MILLER SUPPLY CO.</span>
                        <span className="text-copper">LOT 2026 // PA</span>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 font-mono text-xs">
                        <div>
                            <dt className="text-[0.64rem] uppercase tracking-wider text-ink-muted">Origin</dt>
                            <dd className="mt-0.5 text-ink">Lehigh Valley, PA</dd>
                        </div>
                        <div>
                            <dt className="text-[0.64rem] uppercase tracking-wider text-ink-muted">
                                Open Works
                            </dt>
                            <dd className="mt-0.5 text-accent">{openWorksCount} MIT / Apache-2.0</dd>
                        </div>
                        <div>
                            <dt className="text-[0.64rem] uppercase tracking-wider text-ink-muted">
                                Data Ownership
                            </dt>
                            <dd className="mt-0.5 text-ink">Local SQLite · Files</dd>
                        </div>
                        <div>
                            <dt className="text-[0.64rem] uppercase tracking-wider text-ink-muted">
                                Telemetry
                            </dt>
                            <dd className="mt-0.5 text-ink">0 Trackers · 0 Cookies</dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
}
