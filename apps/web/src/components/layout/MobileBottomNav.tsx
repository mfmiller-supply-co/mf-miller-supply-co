"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ThemePreference } from "@studio/commands";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
    ArrowRightIcon,
    CatalogBookIcon,
    CloseIcon,
    CompassIcon,
    HistoryIcon,
    HomeIcon,
    LabBeakerIcon,
    LandmarkIcon,
    MailIcon,
    MenuGridIcon,
    OpenWorksCodeIcon,
    ProductsStackIcon,
    SearchIcon,
} from "@/components/ui/icons";
import { useSwipeToDismiss, useSwipeUpToOpen } from "@/hooks/useSwipeToDismiss";
import { useStudioCommands } from "@/providers/AppProviders";
import { type FontScalePreference, usePreferencesStore } from "@/stores/preferences-store";

const PRIMARY_TABS = [
    { href: "/", label: "Studio", icon: HomeIcon, exact: true },
    { href: "/products", label: "Products", icon: ProductsStackIcon, exact: false },
    { href: "/lab", label: "Lab", icon: LabBeakerIcon, exact: false },
    { href: "/field-notes", label: "Notes", icon: CatalogBookIcon, exact: false },
] as const;

const MORE_LINKS = [
    {
        href: "/open-works",
        label: "Open Works",
        description: "Open libraries, hubs, and specs",
        icon: OpenWorksCodeIcon,
    },
    {
        href: "/principles",
        label: "Operating Principles",
        description: "How we design and build software",
        icon: CompassIcon,
    },
    {
        href: "/about",
        label: "About the Studio",
        description: "Founder, mission, Lehigh Valley",
        icon: LandmarkIcon,
    },
    {
        href: "/now",
        label: "On the Bench (Now)",
        description: "What we are actively building right now",
        icon: CompassIcon,
    },
    {
        href: "/colophon",
        label: "Colophon",
        description: "Static export, Rust/WASM, zero trackers",
        icon: OpenWorksCodeIcon,
    },
    {
        href: "/changelog",
        label: "Changelog",
        description: "Published releases and milestones",
        icon: HistoryIcon,
    },
    {
        href: "/contact",
        label: "Contact",
        description: "Write directly to Matt Miller",
        icon: MailIcon,
    },
] as const;

export function MobileBottomNav() {
    const pathname = usePathname() || "/";
    const [sheetOpen, setSheetOpen] = useState(false);
    const [hiddenAtPath, setHiddenAtPath] = useState<string | null>(null);
    const { executeCommand } = useStudioCommands();
    const theme = usePreferencesStore((s) => s.theme);
    const viewMode = usePreferencesStore((s) => s.viewMode);
    const setViewMode = usePreferencesStore((s) => s.setViewMode);
    const fontScale = usePreferencesStore((s) => s.fontScale);
    const setFontScale = usePreferencesStore((s) => s.setFontScale);

    const navHidden = !sheetOpen && hiddenAtPath === pathname;

    useEffect(() => {
        document.documentElement.dataset.mobileNavHidden = navHidden ? "true" : "false";
        return () => {
            delete document.documentElement.dataset.mobileNavHidden;
        };
    }, [navHidden]);

    useEffect(() => {
        let rafId: number | null = null;
        let lastY = Math.max(0, window.scrollY || 0);
        let downDelta = 0;
        let upDelta = 0;

        const evaluate = () => {
            rafId = null;
            const docHeight = document.documentElement.scrollHeight;
            const viewHeight = window.visualViewport?.height ?? window.innerHeight;
            const maxScroll = Math.max(0, docHeight - viewHeight);
            // Clamp to [0, maxScroll] so iOS rubber-band overscroll never flickers the bar
            const y = Math.max(0, Math.min(window.scrollY || 0, maxScroll));
            const delta = y - lastY;
            lastY = y;

            if (y <= 48 || (maxScroll > 120 && maxScroll - y <= 64)) {
                downDelta = 0;
                upDelta = 0;
                setHiddenAtPath(null);
                return;
            }

            if (delta > 0) {
                downDelta += delta;
                upDelta = 0;
                if (y > 80 && downDelta >= 28) {
                    setHiddenAtPath(pathname);
                    downDelta = 0;
                }
            } else if (delta < 0) {
                upDelta += Math.abs(delta);
                downDelta = 0;
                if (upDelta >= 16) {
                    setHiddenAtPath(null);
                    upDelta = 0;
                }
            }
        };

        const handleScroll = () => {
            if (rafId !== null) {
                return;
            }
            rafId = -1;
            const id = window.requestAnimationFrame(evaluate);
            if (rafId === -1) {
                rafId = id;
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, [pathname]);

    const openSheet = useCallback(() => setSheetOpen(true), []);
    const closeSheet = useCallback(() => setSheetOpen(false), []);
    const swipe = useSwipeToDismiss({
        onDismiss: closeSheet,
        enabled: sheetOpen,
        enableDetents: true,
        initialDetent: "medium",
        mediumPeekRatio: 0.16,
        mobileOnly: false,
    });
    const dockSwipe = useSwipeUpToOpen({
        onOpen: openSheet,
        enabled: !sheetOpen && !navHidden,
    });

    const isMoreActive = MORE_LINKS.some(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );

    const setThemeOption = (next: ThemePreference) => {
        void executeCommand("theme.set", { theme: next });
    };

    return (
        <>
            <nav
                aria-label="Mobile bottom navigation"
                aria-hidden={navHidden || undefined}
                data-testid="mobile-bottom-nav"
                data-scroll-hidden={navHidden ? "true" : "false"}
                className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-1 pointer-events-none transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform md:hidden ${
                    navHidden ? "translate-y-[calc(100%+1.5rem)] opacity-0" : "translate-y-0 opacity-100"
                }`}
            >
                <div
                    ref={dockSwipe.dockRef}
                    className={`glass-bar grid grid-cols-5 rounded-2xl border border-[var(--glass-border)] p-1 shadow-[var(--shadow-panel)] ${
                        navHidden ? "pointer-events-none" : "pointer-events-auto"
                    }`}
                >
                    {PRIMARY_TABS.map((tab) => {
                        const Icon = tab.icon;
                        const active = tab.exact
                            ? pathname === tab.href
                            : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                aria-current={active ? "page" : undefined}
                                onClick={(event) => {
                                    if (pathname === tab.href) {
                                        event.preventDefault();
                                        const reduced =
                                            window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
                                            document.documentElement.dataset.reducedMotion === "reduce";
                                        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
                                    }
                                }}
                                className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[0.74rem] font-medium transition-all duration-200 ease-[var(--ease-standard)] active:scale-[0.94] ${
                                    active
                                        ? "bg-accent-soft text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_25%,transparent)]"
                                        : "text-ink-muted hover:text-ink"
                                }`}
                            >
                                <Icon className="h-[20px] w-[20px]" aria-hidden="true" />
                                <span className="leading-none">{tab.label}</span>
                            </Link>
                        );
                    })}

                    <button
                        type="button"
                        onClick={() => setSheetOpen(true)}
                        aria-expanded={sheetOpen}
                        aria-haspopup="dialog"
                        data-testid="mobile-more-nav-btn"
                        className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[0.74rem] font-medium transition-all duration-200 ease-[var(--ease-standard)] active:scale-[0.94] cursor-pointer ${
                            isMoreActive || sheetOpen
                                ? "bg-accent-soft text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_25%,transparent)]"
                                : "text-ink-muted hover:text-ink"
                        }`}
                    >
                        <MenuGridIcon
                            className={`h-[20px] w-[20px] transition-transform duration-200 ${sheetOpen ? "rotate-90 scale-90" : ""}`}
                        />
                        <span className="leading-none">More</span>
                    </button>
                </div>
            </nav>

            <Dialog.Root
                open={sheetOpen}
                onOpenChange={(next) => {
                    if (next) {
                        setSheetOpen(true);
                    } else {
                        swipe.dismissAnimated();
                    }
                }}
            >
                <Dialog.Portal>
                    <Dialog.Overlay
                        ref={swipe.overlayRef}
                        className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[5px] md:hidden"
                    />
                    <Dialog.Content
                        ref={swipe.sheetRef}
                        data-testid="mobile-more-sheet"
                        onOpenAutoFocus={(event) => {
                            if (
                                typeof window !== "undefined" &&
                                window.matchMedia("(pointer: coarse)").matches
                            ) {
                                event.preventDefault();
                            }
                        }}
                        className="glass-sheet fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-[24px] border-t border-[var(--glass-border)] text-ink pb-[max(1.25rem,env(safe-area-inset-bottom))] md:hidden"
                    >
                        <div
                            ref={swipe.handleRef}
                            data-testid="mobile-more-handle"
                            style={{ touchAction: "none" }}
                            className="shrink-0 cursor-grab select-none active:cursor-grabbing"
                        >
                            <div className="flex justify-center pt-3 pb-1.5" aria-hidden="true">
                                <span className="h-1.5 w-11 rounded-full bg-border-strong" />
                            </div>

                            <div className="flex items-center justify-between border-b border-border px-5 pb-3 pt-1">
                                <div>
                                    <Dialog.Title className="font-editorial text-xl font-medium text-ink">
                                        M.F. Miller Supply Co.
                                    </Dialog.Title>
                                    <Dialog.Description className="text-xs text-ink-muted">
                                        Swipe up to expand · Swipe down to close
                                    </Dialog.Description>
                                </div>
                                <button
                                    type="button"
                                    onClick={swipe.dismissAnimated}
                                    aria-label="Close navigation menu"
                                    className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-ink-muted hover:bg-surface-subtle hover:text-ink cursor-pointer"
                                >
                                    <CloseIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <div
                            ref={swipe.bodyRef}
                            className="min-h-0 flex-1 overscroll-contain overflow-y-auto px-5 pb-16 pt-4 space-y-5"
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    setSheetOpen(false);
                                    void executeCommand("search.open");
                                }}
                                className="flex min-h-[52px] w-full items-center justify-between rounded-xl border border-border-strong bg-bg/70 px-4 text-base font-medium text-ink transition-colors hover:border-accent/50 cursor-pointer"
                            >
                                <span className="inline-flex items-center gap-3">
                                    <SearchIcon className="h-5 w-5 text-accent" />
                                    Search &amp; Commands
                                </span>
                                <ArrowRightIcon className="h-4 w-4 text-ink-muted" />
                            </button>

                            <ul className="divide-y divide-border border-y border-border">
                                {MORE_LINKS.map((item) => {
                                    const Icon = item.icon;
                                    const active =
                                        pathname === item.href || pathname.startsWith(`${item.href}/`);
                                    return (
                                        <li key={item.href}>
                                            <Link
                                                href={item.href}
                                                onClick={() => setSheetOpen(false)}
                                                className={`group flex min-h-[50px] items-center justify-between gap-3 py-2 transition-colors duration-150 active:opacity-75 ${
                                                    active ? "text-accent" : "text-ink hover:text-accent"
                                                }`}
                                            >
                                                <div className="flex items-center gap-3.5">
                                                    <Icon
                                                        className={`h-5 w-5 shrink-0 transition-colors ${
                                                            active
                                                                ? "text-accent"
                                                                : "text-ink-muted group-hover:text-accent"
                                                        }`}
                                                        aria-hidden="true"
                                                    />
                                                    <div>
                                                        <div className="text-base font-medium leading-tight">
                                                            {item.label}
                                                        </div>
                                                        <div className="mt-0.5 text-xs text-ink-muted">
                                                            {item.description}
                                                        </div>
                                                    </div>
                                                </div>
                                                <ArrowRightIcon className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent" />
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>

                            <div className="space-y-4 pt-1">
                                <div className="space-y-2">
                                    <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                        Store Edition
                                    </p>
                                    <div
                                        className="grid grid-cols-2 gap-2"
                                        role="group"
                                        aria-label="Store edition view mode"
                                    >
                                        {(
                                            [
                                                ["studio", "Modern Studio"],
                                                ["catalog", "1897 Catalog"],
                                            ] as const
                                        ).map(([value, label]) => (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() => {
                                                    setViewMode(value);
                                                    swipe.dismissAnimated();
                                                }}
                                                aria-pressed={viewMode === value}
                                                className={`min-h-[46px] rounded-xl border font-mono text-sm transition-all cursor-pointer ${
                                                    viewMode === value
                                                        ? "border-accent-border bg-accent-fill text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                                                        : "border-border-strong bg-bg/60 text-ink-secondary"
                                                }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                        Appearance
                                    </p>
                                    <div
                                        className="grid grid-cols-3 gap-2"
                                        role="group"
                                        aria-label="Appearance theme"
                                    >
                                        {(["light", "dark", "system"] as const).map((option) => (
                                            <button
                                                key={option}
                                                type="button"
                                                onClick={() => setThemeOption(option)}
                                                aria-pressed={theme === option}
                                                className={`min-h-[46px] rounded-xl border font-mono text-sm capitalize transition-all cursor-pointer ${
                                                    theme === option
                                                        ? "border-accent-border bg-accent-fill text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                                                        : "border-border-strong bg-bg/60 text-ink-secondary"
                                                }`}
                                            >
                                                {option}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                        Text Size
                                    </p>
                                    <div
                                        className="grid grid-cols-3 gap-2"
                                        role="group"
                                        aria-label="Text size"
                                    >
                                        {(
                                            [
                                                ["default", "100%"],
                                                ["comfortable", "106%"],
                                                ["large", "112%"],
                                            ] as Array<[FontScalePreference, string]>
                                        ).map(([value, label]) => (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() => setFontScale(value)}
                                                aria-pressed={fontScale === value}
                                                className={`min-h-[46px] rounded-xl border font-mono text-sm transition-all cursor-pointer ${
                                                    fontScale === value
                                                        ? "border-accent-border bg-accent-fill text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                                                        : "border-border-strong bg-bg/60 text-ink-secondary"
                                                }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </>
    );
}
