"use client";

import { ArrowUpRight, Terminal } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Kbd } from "@/components/ui/primitives";
import { useStudioCommands } from "@/providers/AppProviders";

function formatLehighValleyClock(date: Date): string {
    try {
        return new Intl.DateTimeFormat("en-US", {
            timeZone: "America/New_York",
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        }).format(date);
    } catch {
        return "00:00:00";
    }
}

const INVENTORY_UNITS = [
    {
        sku: "MFM-001",
        name: "Homeberry",
        spec: "Vault Cartridge",
        specShort: "Vault",
        href: "/products/homeberry",
        led: "#d86e8f",
    },
    {
        sku: "MFM-002",
        name: "Dispersion",
        spec: "Field Optic",
        specShort: "Optic",
        href: "/products/dispersion",
        led: "#74a988",
    },
    {
        sku: "MFM-003",
        name: "Sentinel",
        spec: "LAN Deck",
        specShort: "Deck",
        href: "/products/sentinel",
        led: "#cf9754",
    },
] as const;

/**
 * Blade Runner 2049-inspired live counter diagnostic scope & quick-pull inventory HUD.
 * Displays real Lehigh Valley Eastern Time, an optical CRT vector sweep, quick-pull artifact links,
 * and direct Command Bus launch—zero fabricated metrics.
 */
export function HeroCounterHud() {
    const { executeCommand } = useStudioCommands();
    const [clock, setClock] = useState<string>("--:--:--");

    useEffect(() => {
        const update = () => setClock(formatLehighValleyClock(new Date()));
        const raf = window.requestAnimationFrame(update);
        const id = window.setInterval(update, 1000);
        return () => {
            window.cancelAnimationFrame(raf);
            window.clearInterval(id);
        };
    }, []);

    return (
        <aside
            aria-label="Counter diagnostic telemetry"
            className="counter-brackets counter-scanlines glass-panel relative overflow-hidden rounded-xl border border-border-strong/80 bg-[#0a0d0b]/90 p-4 shadow-[var(--shadow-panel)] sm:p-5"
        >
            {/* Top HUD Header */}
            <div className="flex items-center justify-between border-b border-border pb-3 font-mono text-[0.66rem] uppercase tracking-[0.14em]">
                <span className="inline-flex items-center gap-2 text-copper">
                    <span className="alley-led h-1.5 w-1.5 rounded-full bg-copper" aria-hidden="true" />
                    COUNTER SCOPE // PA-LV
                </span>
                <span className="tabular-nums text-ink-secondary">{clock} ET</span>
            </div>

            {/* Dark CRT Optical Vector Scope */}
            <div className="relative mt-3.5 overflow-hidden rounded-lg border border-border bg-[#060807] p-3">
                <svg
                    viewBox="0 0 320 132"
                    className="block h-auto w-full"
                    role="img"
                    aria-label="Optical studio scope showing Lehigh Valley coordinates and local-first telemetry sweep"
                >
                    <defs>
                        <radialGradient id="hud-scope-bg" cx="50%" cy="50%" r="58%">
                            <stop offset="0%" stopColor="#1b4330" stopOpacity="0.34" />
                            <stop offset="68%" stopColor="#0a0e0c" stopOpacity="0.9" />
                            <stop offset="100%" stopColor="#060807" stopOpacity="1" />
                        </radialGradient>
                        <linearGradient id="hud-sweep-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#74a988" stopOpacity="0" />
                            <stop offset="70%" stopColor="#74a988" stopOpacity="0.18" />
                            <stop offset="100%" stopColor="#cf9754" stopOpacity="0.72" />
                        </linearGradient>
                    </defs>

                    <rect width="320" height="132" fill="url(#hud-scope-bg)" />

                    {/* Precision survey grid */}
                    <g stroke="#ede9df" strokeOpacity="0.06" strokeWidth="0.7">
                        {[40, 80, 120, 160, 200, 240, 280].map((x) => (
                            <line key={x} x1={x} y1="0" x2={x} y2="132" />
                        ))}
                        {[33, 66, 99].map((y) => (
                            <line key={y} x1="0" y1={y} x2="320" y2={y} />
                        ))}
                    </g>

                    {/* Concentric optical rangefinder rings */}
                    <g transform="translate(160 66)" fill="none">
                        <circle r="52" stroke="#74a988" strokeOpacity="0.22" strokeWidth="0.9" />
                        <circle
                            r="34"
                            stroke="#cf9754"
                            strokeOpacity="0.3"
                            strokeWidth="0.9"
                            strokeDasharray="3 3"
                        />
                        <circle r="16" stroke="#ede9df" strokeOpacity="0.24" strokeWidth="0.8" />
                        <line
                            x1="-64"
                            y1="0"
                            x2="64"
                            y2="0"
                            stroke="#74a988"
                            strokeOpacity="0.2"
                            strokeWidth="0.7"
                        />
                        <line
                            x1="0"
                            y1="-58"
                            x2="0"
                            y2="58"
                            stroke="#74a988"
                            strokeOpacity="0.2"
                            strokeWidth="0.7"
                        />

                        {/* Rotating radar sweep arm */}
                        <g className="hud-radar-arm">
                            <path d="M0 0 L0 -52 A52 52 0 0 1 36 -37 Z" fill="#74a988" fillOpacity="0.16" />
                            <line
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="-52"
                                stroke="#cf9754"
                                strokeOpacity="0.85"
                                strokeWidth="1.2"
                            />
                        </g>

                        {/* Static coordinate target pips */}
                        <circle cx="-18" cy="-12" r="2.2" fill="#d86e8f" className="studio-pulse-dot" />
                        <circle cx="14" cy="-8" r="2.2" fill="#74a988" />
                        <circle cx="8" cy="18" r="2.2" fill="#cf9754" />
                    </g>

                    {/* Horizontal scanning light beam */}
                    <rect
                        x="0"
                        y="0"
                        width="56"
                        height="132"
                        fill="url(#hud-sweep-grad)"
                        className="hud-scan-beam"
                    />

                    {/* Corner scope legends */}
                    <text
                        x="10"
                        y="16"
                        fill="#74a988"
                        fontSize="7.5"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1.2"
                    >
                        WASM // READY
                    </text>
                    <text
                        x="310"
                        y="16"
                        textAnchor="end"
                        fill="#cf9754"
                        fontSize="7.5"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1.2"
                    >
                        3 ARTIFACTS
                    </text>
                    <text
                        x="10"
                        y="122"
                        fill="#9fa39b"
                        fontSize="7"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1"
                    >
                        40.6084° N · 75.4902° W
                    </text>
                    <text
                        x="310"
                        y="122"
                        textAnchor="end"
                        fill="#9fa39b"
                        fontSize="7"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1"
                    >
                        0 TRACKERS
                    </text>
                </svg>
            </div>

            {/* Quick-Pull Shelf Inventory */}
            <div className="mt-3.5 divide-y divide-border/80 rounded-lg border border-border bg-bg/75">
                {INVENTORY_UNITS.map((unit) => (
                    <Link
                        key={unit.sku}
                        href={unit.href}
                        className="group flex min-h-[42px] items-center justify-between gap-2 px-3 py-2 font-mono text-xs transition-colors hover:bg-surface-subtle/60 sm:min-h-0"
                    >
                        <span className="flex min-w-0 items-center gap-2.5">
                            <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: unit.led }}
                            />
                            <span className="text-[0.68rem] text-copper">{unit.sku}</span>
                            <span className="truncate font-sans font-medium text-ink transition-colors group-hover:text-accent">
                                {unit.name}
                            </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5 text-[0.66rem] uppercase tracking-wider text-ink-muted">
                            <span className="sm:hidden">{unit.specShort}</span>
                            <span className="hidden sm:inline">{unit.spec}</span>
                            <ArrowUpRight
                                className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                                aria-hidden="true"
                            />
                        </span>
                    </Link>
                ))}
            </div>

            {/* Bottom Command Bus Trigger */}
            <div className="mt-3 flex items-center justify-between gap-2 pt-1 font-mono text-[0.68rem]">
                <button
                    type="button"
                    onClick={() => {
                        void executeCommand("search.open");
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 text-ink-secondary transition-colors hover:text-ink cursor-pointer sm:min-h-0"
                >
                    <Terminal className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>OPEN CMD BUS</span>
                    <Kbd>⌘K</Kbd>
                </button>
                <span className="uppercase tracking-[0.12em] text-ink-muted">LOCAL-FIRST</span>
            </div>
        </aside>
    );
}
