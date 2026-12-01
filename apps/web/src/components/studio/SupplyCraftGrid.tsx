"use client";

import { ArrowRight, Check, Cpu, HardDrive, KeyRound, PackageCheck } from "lucide-react";
import Link from "next/link";
import { Kbd } from "@/components/ui/primitives";
import { useStudioCommands } from "@/providers/AppProviders";

/**
 * Original M.F. Miller Supply Co. "Standard Issue" specification ledger.
 * Explains how every software package is constructed—dry industrial outfitter wit, zero gimmicks.
 */
export function SupplyCraftGrid({ openWorksCount }: { openWorksCount: number }) {
    const { executeCommand } = useStudioCommands();

    return (
        <div className="heritage-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] md:grid-cols-2">
            {/* Spec 01: Local-First Storage */}
            <div className="heritage-cell flex flex-col justify-between gap-6 p-6 sm:p-7">
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            STD-01 // OWNERSHIP
                        </span>
                        <HardDrive className="h-4 w-4 text-accent" aria-hidden="true" />
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink">
                        Your files live on your disk first.
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                        Every product opens immediately without creating an account or signing into a cloud
                        portal. Local SQLite databases and plain formats come standard; sync is always
                        optional and end-to-end encrypted.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3.5 font-mono text-[0.7rem] text-ink-muted">
                    <span>SQLITE · YRS CRDT · HBSYNC01</span>
                    <Link
                        href="/open-works/homeberry-sync"
                        className="inline-flex items-center gap-1 text-accent hover:underline underline-offset-4"
                    >
                        Inspect sync engine
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                </div>
            </div>

            {/* Spec 02: Native & Rust Construction */}
            <div className="heritage-cell flex flex-col justify-between gap-6 p-6 sm:p-7">
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            STD-02 // CONSTRUCTION
                        </span>
                        <Cpu className="h-4 w-4 text-accent" aria-hidden="true" />
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink">
                        Heavy-duty native &amp; Rust internals.
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                        Swift 6 and SwiftUI on Apple platforms, compiled Rust for math, geometry, and LAN
                        hardware bridges, and WebAssembly workers when serious computation runs on the web.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3.5 font-mono text-[0.7rem] text-ink-muted">
                    <span>SWIFT 6 · RUST · WEBASSEMBLY</span>
                    <Link
                        href="/lab"
                        className="inline-flex items-center gap-1 text-accent hover:underline underline-offset-4"
                    >
                        Test live WASM lab
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                </div>
            </div>

            {/* Spec 03: Open Replacement Parts */}
            <div className="heritage-cell flex flex-col justify-between gap-6 p-6 sm:p-7">
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            STD-03 // OPEN PARTS
                        </span>
                        <KeyRound className="h-4 w-4 text-accent" aria-hidden="true" />
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink">
                        Inspectable parts, zero artificial lock-in.
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                        Foundational probability math, course geometry specs, E2E CRDT crates, and self-hosted
                        sync hubs ship in the open under MIT and Apache-2.0 so you can audit how every piece
                        works.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3.5 font-mono text-[0.7rem] text-ink-muted">
                    <span>{openWorksCount} PUBLIC REPOSITORIES</span>
                    <Link
                        href="/open-works"
                        className="inline-flex items-center gap-1 text-accent hover:underline underline-offset-4"
                    >
                        Browse Open Works
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                </div>
            </div>

            {/* Spec 04: Maker's Packing Ticket & Command Bus */}
            <div className="heritage-cell flex flex-col justify-between gap-6 p-6 sm:p-7">
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            STD-04 // PACKING TICKET
                        </span>
                        <PackageCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink">
                        Packed in Pennsylvania&rsquo;s Lehigh Valley.
                    </h3>
                    <div className="rounded-lg border border-border bg-bg/75 p-3.5 space-y-2 font-mono text-xs">
                        <div className="flex items-center justify-between border-b border-border/80 pb-2 text-[0.68rem] uppercase tracking-[0.12em]">
                            <span className="text-ink">M.F. MILLER SUPPLY CO.</span>
                            <span className="text-copper">ZERO TRACKERS</span>
                        </div>
                        <ul className="space-y-1 text-[0.72rem] text-ink-secondary">
                            <li className="flex items-center gap-2">
                                <Check className="h-3 w-3 text-accent" aria-hidden="true" />
                                Independent &amp; founder-operated (Est. 2026)
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="h-3 w-3 text-accent" aria-hidden="true" />
                                Zero analytics, cookies, or third-party scripts
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3.5 font-mono text-[0.7rem] text-ink-muted">
                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("search.open");
                        }}
                        className="inline-flex items-center gap-1.5 text-ink-secondary transition-colors hover:text-ink cursor-pointer"
                    >
                        <span>Open Command Bus</span>
                        <Kbd>⌘K</Kbd>
                    </button>
                    <Link
                        href="/about"
                        className="inline-flex items-center gap-1 text-accent hover:underline underline-offset-4"
                    >
                        About the studio
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
