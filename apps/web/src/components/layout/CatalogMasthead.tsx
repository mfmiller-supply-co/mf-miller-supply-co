"use client";

import { usePreferencesStore } from "@/stores/preferences-store";

export function CatalogMasthead() {
    const viewMode = usePreferencesStore((s) => s.viewMode);
    const setViewMode = usePreferencesStore((s) => s.setViewMode);
    const hydrated = usePreferencesStore((s) => s.hasHydrated);

    if (!hydrated || viewMode !== "catalog") {
        return null;
    }

    return (
        <div
            data-testid="catalog-masthead"
            className="relative z-40 border-b-[3px] border-double border-[#1b140d] bg-[#f6ecd4] text-[#1b140d]"
        >
            <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-3 sm:px-6 sm:py-4">
                <div className="grid items-center gap-3 md:grid-cols-12">
                    {/* Left provenance box */}
                    <div className="hidden border border-[#1b140d] bg-[#efe0be] px-2.5 py-1.5 text-center font-mono text-[0.62rem] uppercase leading-tight tracking-[0.12em] md:col-span-3 md:block">
                        <div className="font-bold text-[#8f1d14]">Catalogue No. 26</div>
                        <div className="mt-0.5 text-[#3c2e1f]">Lehigh Valley, Penna.</div>
                    </div>

                    {/* Center Sears / Emporium masthead */}
                    <div className="text-center md:col-span-6">
                        <div className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.22em] text-[#8f1d14]">
                            ★ Great Mail-Order Software &amp; Supply Emporium ★
                        </div>
                        <div className="catalog-woodtype mt-0.5 text-xl leading-none tracking-[0.06em] text-[#1b140d] sm:text-3xl">
                            M. F. Miller Supply Co.
                        </div>
                        <p className="mt-1 font-editorial text-xs italic text-[#3c2e1f] sm:text-sm">
                            &ldquo;Honest Domestic &amp; Sporting Software — Shipped Direct Without Cloud
                            Landlords!&rdquo;
                        </p>
                    </div>

                    {/* Right guarantee stamp + return action */}
                    <div className="flex items-center justify-center gap-2.5 md:col-span-3 md:flex-col md:items-end md:gap-1">
                        <span className="border border-[#8f1d14] bg-[#fbf3de] px-2 py-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#8f1d14]">
                            Zero Trackers · Est. 2026
                        </span>
                        <button
                            type="button"
                            onClick={() => setViewMode("studio")}
                            className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-[#1b140d] underline decoration-[#8f1d14] underline-offset-4 hover:text-[#8f1d14] cursor-pointer"
                        >
                            Return to Modern Studio →
                        </button>
                    </div>
                </div>
            </div>

            {/* Classic Sears guarantee ticker strip */}
            <div className="border-t border-[#1b140d] bg-[#1b140d] px-4 py-1 text-center font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#f6ecd4]">
                ☛ Send No Money for Telemetry · All Goods Warranted Local-First · Single Binaries &amp; SQLite
                · Satisfaction Guaranteed or Your Bytes Back!
            </div>
        </div>
    );
}
