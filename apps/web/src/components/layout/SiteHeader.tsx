"use client";

import { StudioMark } from "@studio/ui";
import { Moon, Search, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Kbd } from "@/components/ui/primitives";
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
        <header className="sticky top-0 z-40 border-b border-border bg-bg/92 backdrop-blur-sm">
            <div className="mx-auto flex max-w-[var(--studio-max-width)] items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <Link href="/" className="group flex min-w-0 items-center gap-2.5 text-ink no-underline">
                    <StudioMark
                        size={28}
                        className="shrink-0 text-accent transition-transform duration-150 group-hover:scale-[1.03]"
                    />
                    <div className="min-w-0">
                        <span className="block truncate font-editorial text-[1.05rem] font-medium leading-tight tracking-tight text-ink">
                            M.F. Miller Supply Co.
                        </span>
                        <span className="hidden font-mono text-[0.65rem] uppercase tracking-[0.12em] text-ink-muted sm:block">
                            Lehigh Valley, PA
                        </span>
                    </div>
                </Link>

                <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
                    {NAV_ITEMS.map((item) => {
                        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-sm transition-colors ${
                                    active
                                        ? "bg-surface-subtle font-medium text-ink"
                                        : "text-ink-secondary hover:bg-surface-subtle/70 hover:text-ink"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("search.open");
                        }}
                        data-testid="open-command-palette-btn"
                        aria-label="Open command palette and search"
                        className="inline-flex h-8 items-center gap-2 rounded-[var(--radius-sm)] border border-border-strong bg-surface px-2.5 text-xs text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer"
                    >
                        <Search className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Search</span>
                        <Kbd className="hidden sm:inline-flex">{formatShortcutLabel("Mod+K")}</Kbd>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            void executeCommand("theme.toggle");
                        }}
                        data-testid="theme-toggle-btn"
                        aria-label="Toggle light and dark appearance"
                        title="Toggle appearance"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer"
                    >
                        {effectiveTheme === "dark" ? (
                            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {/* Always-visible, uncluttered mobile navigation strip */}
            <nav
                aria-label="Mobile navigation"
                className="flex items-center gap-1 overflow-x-auto border-t border-border/80 px-4 py-1.5 md:hidden"
            >
                {NAV_ITEMS.map((item) => {
                    const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`shrink-0 rounded-[var(--radius-sm)] px-2.5 py-1 text-xs transition-colors ${
                                active
                                    ? "bg-surface-subtle font-medium text-ink"
                                    : "text-ink-secondary hover:text-ink"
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
