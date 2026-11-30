"use client";

import { StudioMark } from "@studio/ui";
import { Moon, Search, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

export function SiteHeader() {
    const pathname = usePathname() || "/";
    const { executeCommand } = useStudioCommands();
    const theme = usePreferencesStore((s) => s.theme);
    const hydrated = usePreferencesStore((s) => s.hasHydrated);
    const effectiveTheme = hydrated ? resolveEffectiveTheme(theme) : "light";

    return (
        <header className="sticky top-0 z-40 border-b border-border bg-bg/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm">
            <div className="mx-auto flex max-w-[var(--studio-max-width)] items-center justify-between gap-2 px-4 py-1.5 sm:gap-4 sm:px-6 md:py-3">
                <Link
                    href="/"
                    className="group flex min-h-[48px] min-w-0 items-center gap-2.5 text-ink no-underline md:min-h-0"
                >
                    <StudioMark size={24} className="shrink-0 text-ink md:h-[22px] md:w-[22px]" />
                    <span className="truncate font-editorial text-[1.16rem] font-medium tracking-[-0.015em] text-ink md:text-[1.12rem]">
                        M.F. Miller Supply Co.
                    </span>
                </Link>

                <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
                    {NAV_ITEMS.map((item) => {
                        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                className={`py-1 text-[0.875rem] transition-colors ${
                                    active
                                        ? "border-b border-ink font-medium text-ink"
                                        : "text-ink-muted hover:text-ink"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex shrink-0 items-center gap-1 font-mono text-xs text-ink-muted md:gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("search.open");
                        }}
                        data-testid="open-command-palette-btn"
                        aria-label="Open command palette and search"
                        className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-sm)] text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer md:h-auto md:w-auto md:gap-1.5 md:rounded-none md:px-0 md:py-1 md:hover:bg-transparent"
                    >
                        <Search className="h-5 w-5 md:hidden" aria-hidden="true" />
                        <span className="hidden md:inline">Index</span>
                        <span className="hidden text-ink-muted md:inline">
                            {hydrated ? formatShortcutLabel("Mod+K") : "⌘K"}
                        </span>
                    </button>

                    <span aria-hidden="true" className="hidden h-3.5 w-px bg-border-strong md:inline-block" />

                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("theme.toggle");
                        }}
                        data-testid="theme-toggle-btn"
                        aria-label="Toggle light and dark appearance"
                        className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-sm)] text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer md:h-auto md:w-auto md:rounded-none md:px-0 md:py-1 md:hover:bg-transparent"
                    >
                        {effectiveTheme === "dark" ? (
                            <Sun className="h-5 w-5 md:hidden" aria-hidden="true" />
                        ) : (
                            <Moon className="h-5 w-5 md:hidden" aria-hidden="true" />
                        )}
                        <span className="hidden md:inline">
                            {effectiveTheme === "dark" ? "Light" : "Dark"}
                        </span>
                    </button>
                </div>
            </div>
        </header>
    );
}
