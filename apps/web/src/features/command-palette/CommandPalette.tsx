"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { SearchDocument, SearchIndex } from "@studio/contracts";
import { searchDocuments } from "@studio/search";
import { useDebouncedValue } from "@tanstack/react-pacer";
import { useQuery } from "@tanstack/react-query";
import { Command } from "cmdk";
import { Copy, Download, RotateCcw, Sparkles, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import {
    CatalogBookIcon,
    CloseIcon,
    CompassIcon,
    HistoryIcon,
    HomeIcon,
    KeyboardIcon,
    LabBeakerIcon,
    LandmarkIcon,
    MailIcon,
    OpenWorksCodeIcon,
    ProductsStackIcon,
    SearchIcon,
    SunIcon,
} from "@/components/ui/icons";
import { IndeterminateBar, SkeletonBlock, StudioSpinner } from "@/components/ui/loaders";
import { Kbd } from "@/components/ui/primitives";
import { formatShortcutLabel, resolveCommandHotkey } from "@/hooks/useStudioHotkeys";
import { useSwipeToDismiss } from "@mfmiller-supply-co/ui/hooks";
import { useStudioCommands } from "@/providers/AppProviders";
import { usePreferencesStore } from "@/stores/preferences-store";

interface HiddenBenchCommand {
    id: string;
    label: string;
    description: string;
    eventName: string;
    triggers: string[];
}

const HIDDEN_BENCH_COMMANDS: HiddenBenchCommand[] = [
    {
        id: "bench.blueprint",
        label: "Toggle Blueprint Schematic Mode",
        description: "Overlay architectural drafting grid and container boundaries",
        eventName: "studio:toggle-blueprint",
        triggers: ["blueprint", "xray", "wireframe", "cad", "grid"],
    },
    {
        id: "bench.ticket",
        label: "Open Quality Inspection Slip",
        description: "Inspect lot number, live WASM build hash, and zero-tracker stamp",
        eventName: "studio:inspection-ticket",
        triggers: ["ticket", "inspect", "colophon", "slip", "pass", "lot"],
    },
    {
        id: "bench.baseline",
        label: "Run Lehigh Valley Baseline Check",
        description: "Verify studio atmosphere and zero-tracker baseline integrity",
        eventName: "studio:baseline-check",
        triggers: ["baseline", "voight", "blade", "2049", "replicant", "interlinked"],
    },
    {
        id: "bench.audio",
        label: "Toggle Tactile Detent Audio",
        description: "Synthesized Web Audio mechanical clicks for shelf hardware switches",
        eventName: "studio:toggle-audio",
        triggers: ["audio", "sound", "detent", "click", "leica", "mute"],
    },
];

async function fetchSearchIndex(): Promise<SearchIndex> {
    const res = await fetch("/data/search-index.json");
    if (!res.ok) {
        throw new Error(`Failed to fetch search index (${res.status})`);
    }
    return (await res.json()) as SearchIndex;
}

function CommandIcon({ name }: { name?: string }) {
    const cls = "h-[17px] w-[17px] shrink-0 text-ink-muted";
    switch (name) {
        case "home":
            return <HomeIcon className={cls} />;
        case "boxes":
        case "package":
            return <ProductsStackIcon className={cls} />;
        case "code-2":
            return <OpenWorksCodeIcon className={cls} />;
        case "flask-conical":
            return <LabBeakerIcon className={cls} />;
        case "book-open":
        case "file-text":
        case "bookmark":
            return <CatalogBookIcon className={cls} />;
        case "history":
            return <HistoryIcon className={cls} />;
        case "compass":
            return <CompassIcon className={cls} />;
        case "landmark":
            return <LandmarkIcon className={cls} />;
        case "mail":
            return <MailIcon className={cls} />;
        case "sun-moon":
        case "palette":
            return <SunIcon className={cls} />;
        case "keyboard":
            return <KeyboardIcon className={cls} />;
        case "target":
            return <Target className="h-4 w-4 shrink-0 text-ink-muted" />;
        case "download":
            return <Download className="h-4 w-4 shrink-0 text-ink-muted" />;
        case "rotate-ccw":
            return <RotateCcw className="h-4 w-4 shrink-0 text-ink-muted" />;
        case "copy":
        case "link":
            return <Copy className="h-4 w-4 shrink-0 text-ink-muted" />;
        default:
            return <SearchIcon className={cls} />;
    }
}

export function CommandPalette() {
    const router = useRouter();
    const { registry, executeCommand, isCommandAvailable, commandPaletteOpen, setCommandPaletteOpen } =
        useStudioCommands();
    const recentCommandIds = usePreferencesStore((s) => s.recentCommandIds);
    const shortcutOverrides = usePreferencesStore((s) => s.shortcutOverrides);

    const [rawQuery, setRawQuery] = useState("");
    const [debouncedQuery] = useDebouncedValue(rawQuery, { wait: 80 });
    const listScrollRef = useRef<HTMLDivElement | null>(null);

    const {
        data: searchIndex,
        isLoading: isIndexLoading,
        isFetching: isIndexFetching,
    } = useQuery({
        queryKey: ["studio-search-index"],
        queryFn: fetchSearchIndex,
        enabled: commandPaletteOpen,
        staleTime: Infinity,
    });

    const isSearching = isIndexLoading || isIndexFetching || rawQuery !== debouncedQuery;

    const executableCommands = useMemo(
        () =>
            registry
                .list()
                .filter(
                    (cmd) =>
                        cmd.discoverable !== false &&
                        cmd.id !== "search.open" &&
                        !cmd.inputSchema &&
                        isCommandAvailable(cmd.id),
                ),
        [registry, isCommandAvailable],
    );

    const filteredCommands = useMemo(() => {
        const q = debouncedQuery.trim().toLowerCase();
        if (!q) {
            return executableCommands;
        }
        return executableCommands.filter(
            (cmd) =>
                cmd.label.toLowerCase().includes(q) ||
                cmd.description.toLowerCase().includes(q) ||
                cmd.id.toLowerCase().includes(q) ||
                cmd.keywords.some((kw) => kw.toLowerCase().includes(q)),
        );
    }, [executableCommands, debouncedQuery]);

    const recentCommands = useMemo(() => {
        if (debouncedQuery.trim().length > 0) {
            return [];
        }
        return recentCommandIds
            .map((id) => executableCommands.find((cmd) => cmd.id === id))
            .filter((cmd): cmd is NonNullable<typeof cmd> => Boolean(cmd))
            .slice(0, 3);
    }, [recentCommandIds, executableCommands, debouncedQuery]);

    const hiddenMatches = useMemo(() => {
        const q = debouncedQuery.trim().toLowerCase();
        if (q.length < 3) {
            return [];
        }
        return HIDDEN_BENCH_COMMANDS.filter((cmd) =>
            cmd.triggers.some((t) => t.startsWith(q) || q.includes(t)),
        );
    }, [debouncedQuery]);

    const contentMatches = useMemo(() => {
        const docs = searchIndex?.documents ?? [];
        const searchable = docs.filter((d) => d.kind !== "page");
        return searchDocuments(searchable, debouncedQuery, { limit: 12 }).map((r) => r.document);
    }, [searchIndex, debouncedQuery]);

    const groupedContent = useMemo(() => {
        const groups: Record<string, SearchDocument[]> = {
            product: [],
            experiment: [],
            "open-work": [],
            article: [],
            release: [],
        };
        for (const doc of contentMatches) {
            groups[doc.kind]?.push(doc);
        }
        return groups;
    }, [contentMatches]);

    const closeAndReset = useCallback(() => {
        setCommandPaletteOpen(false);
        setRawQuery("");
    }, [setCommandPaletteOpen]);

    const swipe = useSwipeToDismiss({
        onDismiss: closeAndReset,
        enabled: commandPaletteOpen,
        enableDetents: true,
        initialDetent: "large",
        mediumPeekRatio: 0.14,
        mobileOnly: true,
    });

    const { bodyRef: swipeBodyRef } = swipe;
    const setListRef = useCallback(
        (node: HTMLDivElement | null) => {
            listScrollRef.current = node;
            swipeBodyRef(node);
        },
        [swipeBodyRef],
    );

    const runCommand = async (id: string) => {
        const def = registry.get(id);
        if (def?.requiresConfirmation) {
            const confirmed = window.confirm(`${def.label}: ${def.description}. Continue?`);
            if (!confirmed) {
                return;
            }
        }
        closeAndReset();
        await executeCommand(id);
    };

    const openDocument = (doc: SearchDocument) => {
        closeAndReset();
        if (doc.kind === "product") {
            const slug = doc.href.replace(/^\/products\//, "");
            void executeCommand("product.open", { slug });
            return;
        }
        if (doc.kind === "article") {
            const slug = doc.href.replace(/^\/field-notes\//, "");
            void executeCommand("article.open", { slug });
            return;
        }
        router.push(doc.href);
    };

    return (
        <Dialog.Root
            open={commandPaletteOpen}
            onOpenChange={(open) => {
                if (open) {
                    setCommandPaletteOpen(true);
                } else {
                    swipe.dismissAnimated();
                }
            }}
        >
            <Dialog.Portal>
                <Dialog.Overlay
                    ref={swipe.overlayRef}
                    className="studio-overlay fixed inset-0 z-50 bg-black/55 backdrop-blur-[5px]"
                />
                <Dialog.Content
                    ref={swipe.sheetRef}
                    aria-label="Studio Command Palette"
                    data-testid="command-palette-dialog"
                    onOpenAutoFocus={(event) => {
                        if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
                            event.preventDefault();
                        }
                    }}
                    className="glass-sheet studio-dialog fixed inset-x-0 bottom-0 top-6 z-50 flex flex-col overflow-hidden rounded-t-[24px] border-t border-[var(--glass-border)] text-ink pb-[env(safe-area-inset-bottom)] sm:inset-auto sm:left-1/2 sm:top-[12vh] sm:h-auto sm:w-[min(94vw,40rem)] sm:-translate-x-1/2 sm:rounded-2xl sm:border sm:pb-0"
                >
                    <Dialog.Title className="sr-only">M.F. Miller Supply Co. Command Palette</Dialog.Title>
                    <Dialog.Description className="sr-only">
                        Search commands, products, open works, interactive demonstrations, and Field Notes.
                    </Dialog.Description>
                    <Command shouldFilter={false} loop className="flex min-h-0 flex-1 flex-col">
                        <div
                            ref={swipe.handleRef}
                            data-testid="command-palette-handle"
                            style={{ touchAction: "none" }}
                            className="relative shrink-0 cursor-grab select-none border-b border-border px-4 pb-3 pt-2 active:cursor-grabbing sm:cursor-default sm:px-3.5 sm:py-2.5"
                        >
                            <div className="mb-2.5 flex justify-center sm:hidden" aria-hidden="true">
                                <span className="h-1.5 w-11 rounded-full bg-border-strong" />
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="flex min-h-[46px] flex-1 items-center gap-2.5 rounded-[var(--radius-sm)] border border-border-strong bg-bg px-3 transition-colors duration-150 focus-within:border-accent sm:min-h-[38px] sm:border-0 sm:bg-transparent sm:px-0">
                                    {isSearching ? (
                                        <StudioSpinner size={16} label="Searching studio index" />
                                    ) : (
                                        <SearchIcon className="h-[17px] w-[17px] shrink-0 text-ink-muted" />
                                    )}
                                    <Command.Input
                                        value={rawQuery}
                                        onValueChange={setRawQuery}
                                        placeholder="Search products, notes, or commands…"
                                        data-testid="command-palette-input"
                                        className="w-full bg-transparent text-base text-ink placeholder:text-ink-muted outline-none focus:outline-none focus-visible:outline-none sm:text-sm"
                                    />
                                    {rawQuery.length > 0 ? (
                                        <button
                                            type="button"
                                            onClick={() => setRawQuery("")}
                                            aria-label="Clear search text"
                                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer"
                                        >
                                            <CloseIcon className="h-3.5 w-3.5" />
                                        </button>
                                    ) : null}
                                </div>
                                <button
                                    type="button"
                                    onClick={swipe.dismissAnimated}
                                    aria-label="Close command palette"
                                    className="inline-flex h-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] px-2.5 font-mono text-xs text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer sm:h-8 sm:w-8 sm:px-0"
                                >
                                    <span className="sm:hidden">Done</span>
                                    <CloseIcon className="hidden h-4 w-4 sm:block" />
                                </button>
                            </div>
                            <IndeterminateBar
                                active={isSearching}
                                className="absolute inset-x-0 bottom-0 bg-transparent"
                            />
                        </div>

                        <Command.List
                            ref={setListRef}
                            onScroll={() => {
                                if (
                                    typeof window !== "undefined" &&
                                    window.matchMedia("(pointer: coarse)").matches &&
                                    document.activeElement instanceof HTMLInputElement
                                ) {
                                    document.activeElement.blur();
                                }
                            }}
                            className="overscroll-contain flex-1 overflow-y-auto p-3 sm:max-h-[min(60dvh,28rem)] sm:p-2"
                        >
                            {isIndexLoading ? (
                                <div className="space-y-2 p-1" aria-label="Loading search index">
                                    {[0, 1, 2, 3].map((idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] px-2.5 py-2.5"
                                        >
                                            <div className="space-y-1.5 flex-1">
                                                <SkeletonBlock className="h-3.5 w-44" />
                                                <SkeletonBlock className="h-2.5 w-64 max-w-full" />
                                            </div>
                                            <SkeletonBlock className="h-4 w-14 rounded" />
                                        </div>
                                    ))}
                                </div>
                            ) : null}

                            <Command.Empty className="px-3 py-8 text-center text-sm text-ink-muted">
                                No matching commands or studio records found.
                            </Command.Empty>

                            {hiddenMatches.length > 0 ? (
                                <Command.Group
                                    heading="Hidden Bench Tools"
                                    className="mb-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.68rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-copper"
                                >
                                    {hiddenMatches.map((cmd) => (
                                        <Command.Item
                                            key={cmd.id}
                                            value={cmd.id}
                                            onSelect={() => {
                                                closeAndReset();
                                                window.dispatchEvent(new CustomEvent(cmd.eventName));
                                            }}
                                            className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-base transition-colors duration-150 aria-selected:bg-surface-subtle aria-selected:shadow-[inset_2px_0_0_var(--copper)] sm:min-h-0 sm:px-2.5 sm:py-2 sm:text-sm"
                                        >
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <Sparkles
                                                    className="h-4 w-4 shrink-0 text-copper"
                                                    aria-hidden="true"
                                                />
                                                <div className="min-w-0">
                                                    <div className="truncate font-medium text-ink">
                                                        {cmd.label}
                                                    </div>
                                                    <div className="truncate text-xs text-ink-muted">
                                                        {cmd.description}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="shrink-0 rounded border border-copper-border bg-copper-soft px-1.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-wider text-copper">
                                                Bench
                                            </span>
                                        </Command.Item>
                                    ))}
                                </Command.Group>
                            ) : null}

                            {recentCommands.length > 0 ? (
                                <Command.Group
                                    heading="Recently Used"
                                    className="mb-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.68rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-ink-muted"
                                >
                                    {recentCommands.map((cmd) => {
                                        const shortcut = resolveCommandHotkey(cmd, shortcutOverrides);
                                        return (
                                            <Command.Item
                                                key={`recent-${cmd.id}`}
                                                value={`recent-${cmd.id}`}
                                                onSelect={() => {
                                                    void runCommand(cmd.id);
                                                }}
                                                className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-base transition-colors duration-150 aria-selected:bg-surface-subtle aria-selected:shadow-[inset_2px_0_0_var(--accent)] sm:min-h-0 sm:px-2.5 sm:py-2 sm:text-sm"
                                            >
                                                <div className="flex min-w-0 items-center gap-2.5">
                                                    <CommandIcon name={cmd.icon} />
                                                    <span className="truncate font-medium text-ink">
                                                        {cmd.label}
                                                    </span>
                                                </div>
                                                {shortcut ? (
                                                    <Kbd className="hidden md:inline-flex">
                                                        {formatShortcutLabel(String(shortcut))}
                                                    </Kbd>
                                                ) : null}
                                            </Command.Item>
                                        );
                                    })}
                                </Command.Group>
                            ) : null}

                            {(
                                [
                                    ["product", "Products"],
                                    ["experiment", "Interactive Lab"],
                                    ["open-work", "Open Works"],
                                    ["article", "Field Notes"],
                                    ["release", "Changelog"],
                                ] as const
                            ).map(([kind, label]) => {
                                const docs = groupedContent[kind] ?? [];
                                if (docs.length === 0) {
                                    return null;
                                }
                                return (
                                    <Command.Group
                                        key={kind}
                                        heading={label}
                                        className="mb-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.68rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-ink-muted"
                                    >
                                        {docs.map((doc) => (
                                            <Command.Item
                                                key={doc.id}
                                                value={`${doc.id}-${doc.title}`}
                                                onSelect={() => openDocument(doc)}
                                                className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-base transition-colors duration-150 aria-selected:bg-surface-subtle aria-selected:shadow-[inset_2px_0_0_var(--accent)] sm:min-h-0 sm:px-2.5 sm:py-2 sm:text-sm"
                                            >
                                                <div className="min-w-0">
                                                    <div className="truncate font-medium text-ink">
                                                        {doc.title}
                                                    </div>
                                                    <div className="truncate text-xs text-ink-muted">
                                                        {doc.subtitle}
                                                    </div>
                                                </div>
                                                <span className="shrink-0 font-mono text-[0.68rem] uppercase text-ink-muted">
                                                    {doc.kind}
                                                </span>
                                            </Command.Item>
                                        ))}
                                    </Command.Group>
                                );
                            })}

                            {filteredCommands.length > 0 ? (
                                <Command.Group
                                    heading="Studio Commands"
                                    className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.68rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-ink-muted"
                                >
                                    {filteredCommands.map((cmd) => {
                                        const shortcut = resolveCommandHotkey(cmd, shortcutOverrides);
                                        return (
                                            <Command.Item
                                                key={cmd.id}
                                                value={cmd.id}
                                                onSelect={() => {
                                                    void runCommand(cmd.id);
                                                }}
                                                className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-base transition-colors duration-150 aria-selected:bg-surface-subtle aria-selected:shadow-[inset_2px_0_0_var(--accent)] sm:min-h-0 sm:px-2.5 sm:py-2 sm:text-sm"
                                            >
                                                <div className="flex min-w-0 items-center gap-2.5">
                                                    <CommandIcon name={cmd.icon} />
                                                    <div className="min-w-0">
                                                        <div className="truncate font-medium text-ink">
                                                            {cmd.label}
                                                        </div>
                                                        <div className="truncate text-xs text-ink-muted">
                                                            {cmd.description}
                                                        </div>
                                                    </div>
                                                </div>
                                                {shortcut ? (
                                                    <Kbd className="hidden md:inline-flex">
                                                        {formatShortcutLabel(String(shortcut))}
                                                    </Kbd>
                                                ) : null}
                                            </Command.Item>
                                        );
                                    })}
                                </Command.Group>
                            ) : null}
                        </Command.List>

                        <div className="flex items-center justify-between border-t border-border bg-bg/60 px-3.5 py-2 text-[0.72rem] text-ink-muted">
                            <span className="font-mono">Canonical Command Bus · Local Search</span>
                            <div className="hidden items-center gap-3 md:flex">
                                <span className="inline-flex items-center gap-1.5">
                                    <Kbd size="sm">↑↓</Kbd>
                                    <span>Navigate</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Kbd size="sm">↵</Kbd>
                                    <span>Execute</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Kbd size="sm">Esc</Kbd>
                                    <span>Close</span>
                                </span>
                            </div>
                        </div>
                    </Command>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
