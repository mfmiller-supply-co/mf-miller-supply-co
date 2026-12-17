"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { CommandDefinition } from "@studio/commands";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { CloseIcon, KeyboardIcon } from "@/components/ui/icons";
import { Button, Kbd } from "@/components/ui/primitives";
import {
    detectStudioShortcutConflicts,
    formatShortcutLabel,
    resolveCommandHotkey,
    useHotkeyRecorder,
} from "@/hooks/useStudioHotkeys";
import { useSwipeToDismiss } from "@mfmiller-supply-co/ui/hooks";
import { useStudioCommands } from "@/providers/AppProviders";
import { usePreferencesStore } from "@/stores/preferences-store";

export function ShortcutsDialog() {
    const { registry, shortcutsDialogOpen, setShortcutsDialogOpen } = useStudioCommands();
    const shortcutOverrides = usePreferencesStore((s) => s.shortcutOverrides);
    const setShortcutOverride = usePreferencesStore((s) => s.setShortcutOverride);
    const [recordingCommandId, setRecordingCommandId] = useState<string | null>(null);

    const closeDialog = useCallback(() => {
        setRecordingCommandId(null);
        setShortcutsDialogOpen(false);
    }, [setShortcutsDialogOpen]);

    const swipe = useSwipeToDismiss({
        onDismiss: closeDialog,
        enabled: shortcutsDialogOpen,
        enableDetents: true,
        initialDetent: "medium",
        mediumPeekRatio: 0.16,
        mobileOnly: true,
    });

    const recorder = useHotkeyRecorder({
        onRecord: (hotkey) => {
            if (recordingCommandId) {
                setShortcutOverride(recordingCommandId, String(hotkey));
            }
            setRecordingCommandId(null);
        },
        onCancel: () => {
            setRecordingCommandId(null);
        },
    });

    const shortcutCommands = useMemo(
        () => registry.list().filter((cmd) => Boolean(cmd.defaultShortcut)),
        [registry],
    );

    const conflicts = useMemo(
        () => detectStudioShortcutConflicts(shortcutCommands, shortcutOverrides),
        [shortcutCommands, shortcutOverrides],
    );

    const conflictCommandSet = useMemo(() => {
        const set = new Set<string>();
        for (const c of conflicts) {
            for (const id of c.commandIds) {
                set.add(id);
            }
        }
        return set;
    }, [conflicts]);

    const grouped = useMemo(() => {
        const scopes: Array<{ key: string; title: string; items: CommandDefinition<unknown, unknown>[] }> = [
            { key: "global", title: "Global", items: [] },
            { key: "navigation", title: "Navigation", items: [] },
            { key: "article", title: "Field Notes", items: [] },
            { key: "lab", title: "Interactive Lab", items: [] },
        ];
        for (const cmd of shortcutCommands) {
            const target = scopes.find((s) => s.key === (cmd.shortcutScope ?? "global"));
            target?.items.push(cmd);
        }
        return scopes.filter((s) => s.items.length > 0);
    }, [shortcutCommands]);

    return (
        <Dialog.Root
            open={shortcutsDialogOpen}
            onOpenChange={(open) => {
                if (open) {
                    setShortcutsDialogOpen(true);
                } else {
                    if (recorder.isRecording) {
                        recorder.cancelRecording();
                    }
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
                    data-testid="shortcuts-dialog"
                    onOpenAutoFocus={(event) => {
                        if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
                            event.preventDefault();
                        }
                    }}
                    className="glass-sheet studio-dialog fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col overflow-hidden rounded-t-[24px] border-t border-[var(--glass-border)] text-ink pb-[env(safe-area-inset-bottom)] sm:inset-auto sm:left-1/2 sm:top-[10vh] sm:max-h-[80dvh] sm:w-[min(94vw,42rem)] sm:-translate-x-1/2 sm:rounded-2xl sm:border sm:pb-0"
                >
                    <div
                        ref={swipe.handleRef}
                        style={{ touchAction: "none" }}
                        className="shrink-0 cursor-grab select-none border-b border-border px-4 pb-3.5 pt-2 active:cursor-grabbing sm:cursor-default sm:px-5 sm:py-4"
                    >
                        <div className="mb-2 flex justify-center sm:hidden" aria-hidden="true">
                            <span className="h-1.5 w-11 rounded-full bg-border-strong" />
                        </div>
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <Dialog.Title className="flex items-center gap-2.5 font-editorial text-xl font-medium text-ink">
                                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent">
                                        <KeyboardIcon className="h-[17px] w-[17px]" />
                                    </span>
                                    Keyboard Shortcuts
                                </Dialog.Title>
                                <Dialog.Description className="mt-0.5 text-xs text-ink-muted">
                                    Powered by TanStack Hotkeys and bound to the canonical command registry.
                                    Tap any binding to customize it locally.
                                </Dialog.Description>
                            </div>
                            <button
                                type="button"
                                onClick={swipe.dismissAnimated}
                                aria-label="Close keyboard shortcuts dialog"
                                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-xs)] text-ink-muted hover:bg-surface-subtle hover:text-ink cursor-pointer sm:h-8 sm:w-8"
                            >
                                <CloseIcon className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    <div
                        ref={swipe.bodyRef}
                        className="min-h-0 flex-1 overscroll-contain overflow-y-auto px-4 pb-12 pt-4 space-y-5 sm:px-5 sm:pb-4"
                    >
                        {conflicts.length > 0 ? (
                            <div
                                role="alert"
                                className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-copper-border bg-copper-soft px-3.5 py-2.5 text-xs text-copper"
                            >
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                <div>
                                    <p className="font-medium">Shortcut conflict detected</p>
                                    <p className="mt-0.5">
                                        {conflicts
                                            .map(
                                                (c) =>
                                                    `${formatShortcutLabel(c.hotkey)} (${c.scope}): ${c.commandIds.join(", ")}`,
                                            )
                                            .join(" · ")}
                                    </p>
                                </div>
                            </div>
                        ) : null}

                        {grouped.map((group) => (
                            <section key={group.key}>
                                <h3 className="section-kicker mb-2">{group.title}</h3>
                                <div className="divide-y divide-border rounded-[var(--radius-sm)] border border-border bg-bg/40">
                                    {group.items.map((cmd) => {
                                        const activeKey = resolveCommandHotkey(cmd, shortcutOverrides);
                                        const isCustomized = Boolean(shortcutOverrides[cmd.id]);
                                        const isRecording =
                                            recordingCommandId === cmd.id && recorder.isRecording;
                                        const hasConflict = conflictCommandSet.has(cmd.id);

                                        return (
                                            <div
                                                key={cmd.id}
                                                className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5"
                                            >
                                                <div className="min-w-0">
                                                    <div className="text-sm font-medium text-ink">
                                                        {cmd.label}
                                                    </div>
                                                    <div className="font-mono text-[0.7rem] text-ink-muted">
                                                        {cmd.id}
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {isCustomized ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setShortcutOverride(cmd.id, null)}
                                                            aria-label={`Reset ${cmd.label} shortcut`}
                                                            className="rounded-[var(--radius-xs)] p-1 text-ink-muted hover:bg-surface-subtle hover:text-ink"
                                                            title="Restore default shortcut"
                                                        >
                                                            <RotateCcw className="h-3.5 w-3.5" />
                                                        </button>
                                                    ) : null}

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (isRecording) {
                                                                recorder.cancelRecording();
                                                                setRecordingCommandId(null);
                                                            } else {
                                                                setRecordingCommandId(cmd.id);
                                                                recorder.startRecording();
                                                            }
                                                        }}
                                                        className={`rounded-[var(--radius-sm)] border px-2 py-1 text-xs transition-colors ${
                                                            isRecording
                                                                ? "border-accent bg-accent-soft text-accent"
                                                                : hasConflict
                                                                  ? "border-copper-border bg-copper-soft text-copper"
                                                                  : "border-transparent hover:border-border-strong"
                                                        }`}
                                                    >
                                                        {isRecording ? (
                                                            <span className="font-mono text-[0.72rem]">
                                                                Press keys… (Esc)
                                                            </span>
                                                        ) : (
                                                            <Kbd>
                                                                {formatShortcutLabel(
                                                                    activeKey ? String(activeKey) : "",
                                                                )}
                                                            </Kbd>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>

                    <div className="flex flex-col gap-3 border-t border-border bg-bg/60 px-4 py-3 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <span>Shortcuts pause automatically inside text inputs and modals.</span>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setShortcutsDialogOpen(false)}
                            className="w-full sm:w-auto"
                        >
                            Done
                        </Button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
