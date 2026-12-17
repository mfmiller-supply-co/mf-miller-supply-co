"use client";

import {
    CommandBus,
    type CommandExecutionContext,
    type CommandRegistry,
    type CommandResult,
    createStudioCommandRegistry,
} from "@studio/commands";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { usePathname, useRouter } from "next/navigation";
import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { resolveCommandHotkey, useStudioHotkey } from "@/hooks/useStudioHotkeys";
import { registerStudioWebMcp } from "@/lib/webmcp";
import { resolveEffectiveTheme, usePreferencesStore } from "@/stores/preferences-store";

export interface DemoHandlers {
    reset: () => void;
    exportJson: () => void;
    applyOptimalAim?: () => void;
}

interface StudioCommandContextValue {
    registry: CommandRegistry;
    bus: CommandBus;
    executeCommand: <TInput = void, TData = undefined>(
        commandId: string,
        input?: TInput,
    ) => Promise<CommandResult<TData>>;
    isCommandAvailable: (commandId: string) => boolean;
    commandPaletteOpen: boolean;
    setCommandPaletteOpen: (open: boolean) => void;
    shortcutsDialogOpen: boolean;
    setShortcutsDialogOpen: (open: boolean) => void;
    setActiveArticleSlug: (slug: string | undefined) => void;
    setActiveDemoHandlers: (handlers: DemoHandlers | undefined) => void;
    toastMessage: string | null;
}

const StudioCommandContext = createContext<StudioCommandContextValue | null>(null);

export function useStudioCommands(): StudioCommandContextValue {
    const ctx = useContext(StudioCommandContext);
    if (!ctx) {
        throw new Error("useStudioCommands must be used within AppProviders");
    }
    return ctx;
}

function ThemeAndPreferenceSynchronizer() {
    const theme = usePreferencesStore((s) => s.theme);
    const viewMode = usePreferencesStore((s) => s.viewMode);
    const hasHydrated = usePreferencesStore((s) => s.hasHydrated);
    const readingWidth = usePreferencesStore((s) => s.readingWidth);
    const fontScale = usePreferencesStore((s) => s.fontScale);
    const reducedMotion = usePreferencesStore((s) => s.reducedMotion);
    const prevEffectiveThemeRef = useRef<"light" | "dark" | null>(null);

    useEffect(() => {
        const root = document.documentElement;
        let transitionTimer: number | null = null;

        const applyTheme = (animate: boolean) => {
            const nextTheme = resolveEffectiveTheme(theme);
            const changed =
                prevEffectiveThemeRef.current !== null && prevEffectiveThemeRef.current !== nextTheme;

            if (animate && changed) {
                root.classList.add("theme-transitioning");
                if (transitionTimer !== null) {
                    window.clearTimeout(transitionTimer);
                }
                transitionTimer = window.setTimeout(() => {
                    root.classList.remove("theme-transitioning");
                }, 260);
            }

            root.dataset.theme = nextTheme;
            prevEffectiveThemeRef.current = nextTheme;
        };

        applyTheme(hasHydrated);

        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const handleChange = () => {
            if (theme === "system") {
                applyTheme(true);
            }
        };
        media.addEventListener("change", handleChange);
        return () => {
            media.removeEventListener("change", handleChange);
            if (transitionTimer !== null) {
                window.clearTimeout(transitionTimer);
            }
        };
    }, [theme, hasHydrated]);

    useEffect(() => {
        const root = document.documentElement;
        root.dataset.viewMode = viewMode;
        root.dataset.readingWidth = readingWidth;
        root.dataset.fontScale = fontScale;
        root.dataset.reducedMotion = reducedMotion;
    }, [viewMode, readingWidth, fontScale, reducedMotion]);

    return null;
}

function GlobalHotkeyBindings() {
    const { registry, executeCommand, isCommandAvailable, commandPaletteOpen, shortcutsDialogOpen } =
        useStudioCommands();
    const shortcutOverrides = usePreferencesStore((s) => s.shortcutOverrides);
    const modalOpen = commandPaletteOpen || shortcutsDialogOpen;

    const keyFor = (id: string) => {
        const cmd = registry.get(id);
        return cmd ? resolveCommandHotkey(cmd, shortcutOverrides) : null;
    };

    // Mod+K works even when focused inside inputs or dialogs to toggle palette cleanly
    useStudioHotkey(
        keyFor("search.open"),
        () => {
            void executeCommand("search.open");
        },
        { enabled: !shortcutsDialogOpen, allowInInputs: true },
    );

    useStudioHotkey(
        keyFor("shortcuts.open"),
        () => {
            void executeCommand("shortcuts.open");
        },
        { enabled: !modalOpen },
    );

    useStudioHotkey(
        keyFor("theme.toggle"),
        () => {
            void executeCommand("theme.toggle");
        },
        { enabled: !modalOpen },
    );

    useStudioHotkey(
        keyFor("navigation.home"),
        () => {
            void executeCommand("navigation.home");
        },
        { enabled: !modalOpen },
    );

    useStudioHotkey(
        keyFor("navigation.products"),
        () => {
            void executeCommand("navigation.products");
        },
        { enabled: !modalOpen },
    );

    useStudioHotkey(
        keyFor("navigation.open-works"),
        () => {
            void executeCommand("navigation.open-works");
        },
        { enabled: !modalOpen },
    );

    useStudioHotkey(
        keyFor("navigation.lab"),
        () => {
            void executeCommand("navigation.lab");
        },
        { enabled: !modalOpen },
    );

    useStudioHotkey(
        keyFor("navigation.field-notes"),
        () => {
            void executeCommand("navigation.field-notes");
        },
        { enabled: !modalOpen },
    );

    useStudioHotkey(
        keyFor("navigation.changelog"),
        () => {
            void executeCommand("navigation.changelog");
        },
        { enabled: !modalOpen },
    );

    useStudioHotkey(
        keyFor("article.bookmark"),
        () => {
            void executeCommand("article.bookmark");
        },
        { enabled: !modalOpen && isCommandAvailable("article.bookmark") },
    );

    useStudioHotkey(
        keyFor("demo.reset"),
        () => {
            void executeCommand("demo.reset");
        },
        { enabled: !modalOpen && isCommandAvailable("demo.reset") },
    );

    useStudioHotkey(
        keyFor("demo.export"),
        () => {
            void executeCommand("demo.export");
        },
        { enabled: !modalOpen && isCommandAvailable("demo.export") },
    );

    return null;
}

function WebMcpBridge() {
    const { registry, executeCommand } = useStudioCommands();
    const executeRef = useRef(executeCommand);

    useEffect(() => {
        executeRef.current = executeCommand;
    }, [executeCommand]);

    useEffect(() => {
        if (typeof navigator === "undefined" || !navigator.modelContext) {
            return;
        }
        return registerStudioWebMcp(navigator.modelContext, registry, (commandId, input) =>
            executeRef.current(commandId, input),
        );
    }, [registry]);

    return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname() || "/";

    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 5 * 60 * 1000,
                        gcTime: 30 * 60 * 1000,
                        retry: 1,
                        refetchOnWindowFocus: false,
                    },
                },
            }),
    );

    const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
    const [shortcutsDialogOpen, setShortcutsDialogOpen] = useState(false);
    const [activeArticleSlug, setActiveArticleSlug] = useState<string | undefined>(undefined);
    const [activeDemoHandlers, setActiveDemoHandlers] = useState<DemoHandlers | undefined>(undefined);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const registry = useMemo(() => createStudioCommandRegistry(), []);
    const bus = useMemo(() => new CommandBus(registry), [registry]);

    const notify = useCallback((message: string) => {
        setToastMessage(message);
    }, []);

    useEffect(() => {
        if (!toastMessage) {
            return;
        }
        const timer = window.setTimeout(() => setToastMessage(null), 2800);
        return () => window.clearTimeout(timer);
    }, [toastMessage]);

    const buildContext = useCallback((): CommandExecutionContext => {
        const prefs = usePreferencesStore.getState();
        return {
            pathname,
            origin: typeof window !== "undefined" ? window.location.origin : "https://mfmillersupplyco.com",
            navigate: (href) => {
                if (typeof window !== "undefined") {
                    const nextPath = href.replace(/\/$/, "") || "/";
                    const currentPath = pathname.replace(/\/$/, "") || "/";
                    if (nextPath !== currentPath) {
                        window.dispatchEvent(new CustomEvent("studio:nav-start"));
                    } else {
                        const reduced =
                            window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
                            document.documentElement.dataset.reducedMotion === "reduce";
                        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
                        return;
                    }
                }
                router.push(href);
            },
            openExternal: (url) => {
                window.open(url, "_blank", "noopener,noreferrer");
            },
            copyText: async (text) => {
                if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(text);
                }
            },
            fetchArticleMarkdown: async (slug) => {
                const response = await fetch(`/md/field-notes/${encodeURIComponent(slug)}.md`, {
                    headers: { Accept: "text/markdown, text/plain;q=0.9" },
                });
                if (!response.ok) {
                    throw new Error(`Could not load Markdown (${response.status}).`);
                }
                return response.text();
            },
            setTheme: prefs.setTheme,
            toggleTheme: prefs.toggleTheme,
            setViewMode: prefs.setViewMode,
            toggleViewMode: prefs.toggleViewMode,
            resetPreferences: prefs.resetAll,
            toggleBookmark: prefs.toggleBookmark,
            openCommandPalette: () => setCommandPaletteOpen((open) => !open),
            openShortcutsDialog: () => setShortcutsDialogOpen(true),
            notify,
            activeArticleSlug,
            activeDemoHandlers,
        };
    }, [pathname, router, notify, activeArticleSlug, activeDemoHandlers]);

    const executeCommand = useCallback(
        async <TInput = void, TData = undefined>(commandId: string, input?: TInput) => {
            const ctx = buildContext();
            const result = await bus.execute<TInput, TData>(commandId, ctx, input);
            if (result.ok && commandId !== "search.open") {
                usePreferencesStore.getState().recordCommandUse(commandId);
            }
            return result;
        },
        [bus, buildContext],
    );

    const isCommandAvailable = useCallback(
        (commandId: string) => {
            const cmd = registry.get(commandId);
            if (!cmd) {
                return false;
            }
            return cmd.isAvailable ? cmd.isAvailable(buildContext()) : true;
        },
        [registry, buildContext],
    );

    const value = useMemo<StudioCommandContextValue>(
        () => ({
            registry,
            bus,
            executeCommand,
            isCommandAvailable,
            commandPaletteOpen,
            setCommandPaletteOpen,
            shortcutsDialogOpen,
            setShortcutsDialogOpen,
            setActiveArticleSlug,
            setActiveDemoHandlers,
            toastMessage,
        }),
        [
            registry,
            bus,
            executeCommand,
            isCommandAvailable,
            commandPaletteOpen,
            shortcutsDialogOpen,
            toastMessage,
        ],
    );

    return (
        <QueryClientProvider client={queryClient}>
            <HotkeysProvider>
                <StudioCommandContext.Provider value={value}>
                    <ThemeAndPreferenceSynchronizer />
                    <GlobalHotkeyBindings />
                    <WebMcpBridge />
                    {children}
                    {toastMessage ? (
                        <div
                            key={toastMessage}
                            role="status"
                            aria-live="polite"
                            data-testid="studio-toast"
                            className="glass-bar studio-toast fixed bottom-24 right-4 left-4 z-50 overflow-hidden rounded-xl border border-[var(--glass-border)] px-4 py-2.5 text-center text-xs font-medium text-ink shadow-[var(--shadow-panel)] md:bottom-5 md:left-auto md:right-5 md:text-left"
                        >
                            <div className="flex items-center justify-center gap-2 md:justify-start">
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                                />
                                <span>{toastMessage}</span>
                            </div>
                            <span
                                aria-hidden="true"
                                className="studio-toast-bar absolute inset-x-0 bottom-0 h-[2px] bg-accent/70"
                            />
                        </div>
                    ) : null}
                </StudioCommandContext.Provider>
            </HotkeysProvider>
            {process.env.NODE_ENV === "development" ? (
                <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
            ) : null}
        </QueryClientProvider>
    );
}
