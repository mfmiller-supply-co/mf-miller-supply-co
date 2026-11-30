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
        <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-[var(--studio-max-width)] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
                <Link href="/" className="group flex min-w-0 items-center gap-2.5 text-ink no-underline">
                    <StudioMark size={22} className="shrink-0 text-ink" />
                    <span className="truncate font-editorial text-[1.12rem] font-medium tracking-[-0.015em] text-ink">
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

                <div className="flex items-center gap-3 font-mono text-xs text-ink-muted">
                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("search.open");
                        }}
                        data-testid="open-command-palette-btn"
                        aria-label="Open command palette and search"
                        className="inline-flex items-center gap-1.5 py-1 text-ink-secondary transition-colors hover:text-ink cursor-pointer"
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
                        className="py-1 text-ink-secondary transition-colors hover:text-ink cursor-pointer"
                    >
                        {effectiveTheme === "dark" ? "Light" : "Dark"}
                    </button>
                </div>
            </div>

            <nav
                aria-label="Mobile navigation"
                className="flex items-center gap-5 overflow-x-auto border-t border-border/80 px-4 py-2 md:hidden"
            >
                {NAV_ITEMS.map((item) => {
                    const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`shrink-0 text-xs transition-colors ${
                                active
                                    ? "font-medium text-ink underline underline-offset-4"
                                    : "text-ink-muted hover:text-ink"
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
