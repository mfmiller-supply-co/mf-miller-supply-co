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
            className="relative z-40 border-b border-[var(--cat-rule)] bg-[var(--cat-inset)] text-[var(--cat-ink)]"
        >
            <div className="mx-auto flex max-w-[var(--studio-max-width)] items-center justify-between gap-3 px-4 py-1.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] sm:px-6">
                <span className="font-bold text-[var(--cat-crimson)]">Catalogue No. 26</span>
                <span className="hidden text-[var(--cat-ink-soft)] md:inline">
                    M. F. Miller Supply Co. · Lehigh Valley, Penna. · Est. 2026
                </span>
                <button
                    type="button"
                    onClick={() => setViewMode("studio")}
                    className="font-bold text-[var(--cat-ink)] underline decoration-[var(--cat-crimson)] underline-offset-4 transition-colors hover:text-[var(--cat-crimson)] cursor-pointer"
                >
                    Modern View →
                </button>
            </div>
        </div>
    );
}
