"use client";

import { StudioMark } from "@studio/ui";
import { BookOpen, Moon, Search, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { formatShortcutLabel } from "@/hooks/useStudioHotkeys";
import { useStudioCommands } from "@/providers/AppProviders";
import { resolveEffectiveTheme, usePreferencesStore } from "@/stores/preferences-store";

const NAV_ITEMS = [
    { href: "/products", label: "Products" },
    { href: "/open-works", label: "Open Works" },
    { href: "/lab", label: "Lab" },
    { href: "/field-notes", label: "Field Notes" },
    { href: "/about", label: "About" },
] as const;

function scrollPageToTop() {
    const reduced =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.dataset.reducedMotion === "reduce";
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

export function SiteHeader() {
    const pathname = usePathname() || "/";
    const { executeCommand } = useStudioCommands();
    const theme = usePreferencesStore((s) => s.theme);
    const viewMode = usePreferencesStore((s) => s.viewMode);
    const hydrated = usePreferencesStore((s) => s.hasHydrated);
    const effectiveTheme = hydrated ? resolveEffectiveTheme(theme) : "dark";
    const isCatalog = hydrated && viewMode === "catalog";
    const markClicksRef = useRef<number[]>([]);

    const handleMarkClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (event.altKey) {
            event.preventDefault();
            window.dispatchEvent(new CustomEvent("studio:inspection-ticket"));
            return;
        }
        const now = Date.now();
        const recent = markClicksRef.current.filter((t) => now - t < 2200);
        recent.push(now);
        markClicksRef.current = recent;
        if (recent.length >= 5) {
            event.preventDefault();
            markClicksRef.current = [];
            window.dispatchEvent(new CustomEvent("studio:inspection-ticket"));
            return;
        }
        if (pathname === "/" && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
            event.preventDefault();
            scrollPageToTop();
        }
    };

    return (
        <header className="glass-bar sticky top-0 z-40 border-b border-border pt-[env(safe-area-inset-top)]">
            <div className="mx-auto flex max-w-[var(--studio-max-width)] items-center justify-between gap-2 px-4 py-1.5 sm:gap-4 sm:px-6 md:py-2.5">
                <Link
                    href="/"
                    onClick={handleMarkClick}
                    className="group flex min-h-[48px] min-w-0 items-center gap-2.5 text-ink no-underline md:min-h-0"
                >
                    <StudioMark
                        size={24}
                        className="shrink-0 text-accent transition-transform duration-200 group-hover:scale-105 md:h-[22px] md:w-[22px]"
                    />
                    <span className="truncate font-editorial text-[1.08rem] font-semibold tracking-[-0.025em] text-ink md:text-[1.02rem]">
                        M.F. Miller Supply Co.
                    </span>
                </Link>

                <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
                    {NAV_ITEMS.map((item) => {
                        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                onClick={(event) => {
                                    if (
                                        pathname === item.href &&
                                        !event.metaKey &&
                                        !event.ctrlKey &&
                                        !event.shiftKey
                                    ) {
                                        event.preventDefault();
                                        scrollPageToTop();
                                    }
                                }}
                                className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-[0.84rem] transition-all duration-200 ease-[var(--ease-standard)] active:scale-[0.97] ${
                                    active
                                        ? "bg-accent-soft font-medium text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_32%,transparent)]"
                                        : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex shrink-0 items-center gap-1 md:gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("view.toggle-catalog");
                        }}
                        aria-pressed={isCatalog}
                        data-testid="catalog-mode-toggle"
                        title={
                            isCatalog
                                ? "Return to primary studio view (Alt+G)"
                                : "Open 1897 General Store Mail-Order Catalog edition (Alt+G)"
                        }
                        className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border px-2.5 font-mono text-[0.7rem] tracking-wide transition-all duration-200 active:scale-[0.96] cursor-pointer md:h-8 md:px-3 ${
                            isCatalog
                                ? "border-[#8f1d14] bg-[#8f1d14] text-[#fbf4e1] hover:bg-[#72140d]"
                                : "border-copper-border/70 bg-copper-soft/55 text-copper hover:border-copper hover:bg-copper-soft"
                        }`}
                    >
                        <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="hidden sm:inline">
                            {isCatalog ? "Exit 1897 Catalog" : "1897 Catalog"}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("search.open");
                        }}
                        data-testid="open-command-palette-btn"
                        aria-label="Open command palette and search"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-all duration-200 hover:bg-surface-subtle hover:text-ink active:scale-[0.96] cursor-pointer md:h-8 md:w-auto md:gap-2.5 md:border md:border-border md:bg-surface-subtle/60 md:px-3 md:text-xs md:hover:border-border-strong"
                    >
                        <Search
                            className="h-[18px] w-[18px] md:h-3.5 md:w-3.5 md:text-ink-muted"
                            aria-hidden="true"
                        />
                        <span className="hidden md:inline">Search</span>
                        <span className="hidden rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[0.65rem] text-ink-muted md:inline">
                            {hydrated ? formatShortcutLabel("Mod+K") : "⌘K"}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("theme.toggle");
                        }}
                        data-testid="theme-toggle-btn"
                        aria-label="Toggle light and dark appearance"
                        className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-all duration-200 hover:bg-surface-subtle hover:text-ink active:scale-[0.94] cursor-pointer md:h-8 md:w-8 md:border md:border-border md:bg-surface-subtle/60 md:hover:border-border-strong"
                    >
                        <Sun
                            className={`h-5 w-5 transition-all duration-300 ease-[var(--ease-out-expo)] md:h-3.5 md:w-3.5 ${
                                effectiveTheme === "dark"
                                    ? "rotate-0 scale-100 opacity-100"
                                    : "pointer-events-none absolute rotate-90 scale-50 opacity-0"
                            }`}
                            aria-hidden="true"
                        />
                        <Moon
                            className={`h-5 w-5 transition-all duration-300 ease-[var(--ease-out-expo)] md:h-3.5 md:w-3.5 ${
                                effectiveTheme === "light"
                                    ? "rotate-0 scale-100 opacity-100"
                                    : "pointer-events-none absolute -rotate-90 scale-50 opacity-0"
                            }`}
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </div>
        </header>
    );
}
