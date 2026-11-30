"use client";

import { StudioMark } from "@studio/ui";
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
            <div className="mx-auto flex max-w-[var(--studio-max-width)] items-center justify-between gap-2 px-4 py-1.5 sm:gap-4 sm:px-6 sm:py-3">
                <Link
                    href="/"
                    className="group flex min-h-[44px] min-w-0 items-center gap-2 text-ink no-underline sm:min-h-0 sm:gap-2.5"
                >
                    <StudioMark size={22} className="shrink-0 text-ink" />
                    <span className="truncate font-editorial text-[1.05rem] font-medium tracking-[-0.015em] text-ink sm:text-[1.12rem]">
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

                <div className="flex shrink-0 items-center gap-1 font-mono text-xs text-ink-muted sm:gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("search.open");
                        }}
                        data-testid="open-command-palette-btn"
                        aria-label="Open command palette and search"
                        className="inline-flex min-h-[44px] items-center gap-1.5 px-2.5 text-ink-secondary transition-colors hover:text-ink cursor-pointer sm:min-h-0 sm:px-0 sm:py-1"
                    >
                        <span>Index</span>
                        <span className="hidden text-ink-muted sm:inline">
                            {hydrated ? formatShortcutLabel("Mod+K") : "⌘K"}
                        </span>
                    </button>

                    <span aria-hidden="true" className="h-3.5 w-px bg-border-strong" />

                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("theme.toggle");
                        }}
                        data-testid="theme-toggle-btn"
                        aria-label="Toggle light and dark appearance"
                        className="inline-flex min-h-[44px] items-center px-2.5 text-ink-secondary transition-colors hover:text-ink cursor-pointer sm:min-h-0 sm:px-0 sm:py-1"
                    >
                        {effectiveTheme === "dark" ? "Light" : "Dark"}
                    </button>
                </div>
            </div>

            <nav
                aria-label="Mobile navigation"
                className="no-scrollbar flex items-stretch justify-between overflow-x-auto border-t border-border/80 px-2 md:hidden"
            >
                {NAV_ITEMS.map((item) => {
                    const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`inline-flex min-h-[44px] shrink-0 items-center border-b-2 px-2 text-xs transition-colors ${
                                active
                                    ? "border-ink font-medium text-ink"
                                    : "border-transparent text-ink-muted hover:text-ink"
                            }`}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </header>
    );
}
