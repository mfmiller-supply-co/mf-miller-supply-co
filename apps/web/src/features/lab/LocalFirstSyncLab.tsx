"use client";

import type {
    LocalSyncAction,
    LocalSyncState,
    SyncDeviceReplica,
    SyncDocumentBlock,
    SyncLogSeverity,
    SyncOperation,
    SyncPreset,
} from "@studio/contracts";
import { DEFAULT_LOCAL_SYNC_PRESET, getStudioWasmRuntime } from "@studio/wasm";
import {
    AlertTriangle,
    ArrowLeftRight,
    Check,
    CheckCircle2,
    ChevronDown,
    Download,
    Laptop,
    Lock,
    Pencil,
    Plus,
    RotateCcw,
    Smartphone,
    Wifi,
    WifiOff,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { IndeterminateBar, StudioSpinner, SyncWorkbenchSkeleton } from "@/components/ui/loaders";
import { Badge, Button, StatusNotice } from "@/components/ui/primitives";
import { useStudioCommands } from "@/providers/AppProviders";

const PRESET_OPTIONS: Array<{
    id: SyncPreset;
    label: string;
}> = [
    { id: "concurrent_same_block_conflict", label: "Same-Item Conflict" },
    { id: "orthogonal_field_merge", label: "Edit + Check Off" },
    { id: "clean_offline_merge", label: "Independent Edits" },
    { id: "fresh_baseline", label: "Start Fresh" },
];

function summarizeOperation(op: SyncOperation): string {
    switch (op.kind.type) {
        case "update_text":
            return `update_text(${op.kind.blockId}, base=r${op.kind.baseRevision})`;
        case "toggle_checked":
            return `toggle_checked(${op.kind.blockId} → ${op.kind.checked ? "done" : "open"})`;
        case "add_block":
            return `add_block(${op.kind.blockId})`;
        case "adopt_conflict":
            return `adopt_conflict(${op.kind.parentBlockId})`;
        case "dismiss_conflict":
            return `dismiss_conflict(${op.kind.conflictBlockId})`;
    }
}

function logTone(severity: SyncLogSeverity): "accent" | "copper" | "neutral" | "outline" {
    switch (severity) {
        case "auto_merge":
            return "accent";
        case "conflict_preserved":
        case "warning":
            return "copper";
        default:
            return "outline";
    }
}

function logLabel(severity: SyncLogSeverity): string {
    switch (severity) {
        case "auto_merge":
            return "Auto-Merge";
        case "conflict_preserved":
            return "Conflict Copy";
        case "warning":
            return "Deferred";
        default:
            return "Event";
    }
}

function describeSituation(state: LocalSyncState, allOnline: boolean): string {
    if (state.metrics.activeConflicts > 0) {
        return "Both devices converged without losing data. The overlapping offline edit was preserved inline as a Conflict Copy — pick Adopt this copy or Keep primary on either device to resolve it live across both devices.";
    }
    if (!state.metrics.converged) {
        if (!allOnline) {
            return `Offline edits are queued locally (${state.metrics.pendingOpsTotal} pending). Bring both devices back online or click Sync via Hub to merge automatically.`;
        }
        return `Both devices are online with ${state.metrics.pendingOpsTotal} queued ${state.metrics.pendingOpsTotal === 1 ? "change" : "changes"} ready. Click Sync Devices to converge.`;
    }
    if (!allOnline) {
        return "Devices are currently offline — edits stay queued locally on each device until connectivity returns.";
    }
    return "Live-synced through Homeberry Hub — edits, check-offs, and new items propagate automatically between Kitchen Mac and Pocket iPhone. Toggle either device Offline to test offline edits and conflicts.";
}

interface DevicePaneProps {
    device: SyncDeviceReplica;
    busy: boolean;
    onAction: (action: LocalSyncAction) => void;
}

function DevicePane({ device, busy, onAction }: DevicePaneProps) {
    const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
    const [draftText, setDraftText] = useState("");
    const [newBlockText, setNewBlockText] = useState("");

    const visibleBlocks = device.blocks.filter((b) => !b.dismissed);

    const startEditing = (block: SyncDocumentBlock) => {
        setEditingBlockId(block.id);
        setDraftText(block.text);
    };

    const commitEdit = (blockId: string) => {
        const trimmed = draftText.trim();
        setEditingBlockId(null);
        if (trimmed) {
            onAction({ type: "edit_block", replica: device.id, blockId, text: trimmed });
        }
    };

    const handleAddSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        const trimmed = newBlockText.trim();
        if (!trimmed) {
            return;
        }
        onAction({ type: "add_block", replica: device.id, text: trimmed });
        setNewBlockText("");
    };

    const DeviceIcon = device.id === "mac" ? Laptop : Smartphone;

    return (
        <section
            aria-label={`${device.label} local replica`}
            data-testid={`sync-device-${device.id}`}
            className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface/95 shadow-[var(--shadow-subtle)]"
        >
            {/* Calm Homeberry device header */}
            <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-subtle/70 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary">
                        <DeviceIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-ink">{device.label}</h3>
                        <p className="truncate text-[0.72rem] text-ink-muted">
                            {device.outbox.length > 0 ? (
                                <span className="text-copper font-medium">
                                    {device.outbox.length} unsynced{" "}
                                    {device.outbox.length === 1 ? "change" : "changes"}
                                </span>
                            ) : (
                                "Up to date · local SQLite"
                            )}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                        onAction({
                            type: "set_online",
                            replica: device.id,
                            online: !device.online,
                        })
                    }
                    aria-pressed={device.online}
                    data-testid={`toggle-online-${device.id}`}
                    className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[0.7rem] font-medium transition-colors cursor-pointer ${
                        device.online
                            ? "border-accent-border bg-accent-soft text-accent hover:bg-accent-soft/80"
                            : "border-copper-border bg-copper-soft text-copper hover:bg-copper-soft/80"
                    }`}
                >
                    {device.online ? (
                        <>
                            <Wifi className="h-3 w-3" aria-hidden="true" />
                            Online
                        </>
                    ) : (
                        <>
                            <WifiOff className="h-3 w-3" aria-hidden="true" />
                            Offline
                        </>
                    )}
                </button>
            </div>

            {/* Clean Homeberry checklist page */}
            <div className="flex-1 divide-y divide-border/70">
                <div className="px-4 py-2.5 bg-bg/25 flex items-center justify-between">
                    <span className="font-editorial text-xs font-medium text-ink-secondary">
                        Saturday Groceries &amp; Errands
                    </span>
                    <span className="font-mono text-[0.64rem] text-ink-muted">
                        {visibleBlocks.filter((b) => b.conflictOf === null && b.checked).length}/
                        {visibleBlocks.filter((b) => b.conflictOf === null).length} done
                    </span>
                </div>

                {visibleBlocks.map((block) => {
                    const isConflict = block.conflictOf !== null;
                    const isEditing = editingBlockId === block.id;

                    if (isConflict) {
                        return (
                            <div
                                key={block.id}
                                data-testid={`conflict-block-${device.id}-${block.id}`}
                                className="border-l-2 border-l-copper bg-copper-soft/45 px-4 py-3.5 space-y-2.5"
                            >
                                <div className="flex items-center gap-1.5 font-mono text-[0.68rem] font-medium uppercase tracking-wider text-copper">
                                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    Saved conflict copy from{" "}
                                    {block.textBy === "iphone" ? "Pocket iPhone" : "Kitchen Mac"}
                                </div>
                                <p className="text-sm font-medium text-ink leading-snug">
                                    &ldquo;{block.text}&rdquo;
                                </p>
                                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="primary"
                                        disabled={busy}
                                        onClick={() =>
                                            onAction({
                                                type: "adopt_conflict",
                                                replica: device.id,
                                                conflictBlockId: block.id,
                                            })
                                        }
                                        data-testid={`adopt-conflict-${device.id}`}
                                    >
                                        Adopt this copy
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="secondary"
                                        disabled={busy}
                                        onClick={() =>
                                            onAction({
                                                type: "dismiss_conflict",
                                                replica: device.id,
                                                conflictBlockId: block.id,
                                            })
                                        }
                                        data-testid={`dismiss-conflict-${device.id}`}
                                    >
                                        Keep primary
                                    </Button>
                                </div>
                            </div>
                        );
                    }

                    return (
                        <div
                            key={block.id}
                            className="group/row px-4 py-3 transition-colors hover:bg-surface-subtle/40"
                        >
                            <div className="flex items-start gap-3">
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                        onAction({
                                            type: "toggle_checked",
                                            replica: device.id,
                                            blockId: block.id,
                                        })
                                    }
                                    aria-label={`${block.checked ? "Uncheck" : "Check"} ${block.text}`}
                                    aria-pressed={block.checked}
                                    data-testid={`check-${device.id}-${block.id}`}
                                    className="-m-2 flex h-9 w-9 shrink-0 items-center justify-center cursor-pointer sm:-m-1 sm:h-7 sm:w-7"
                                >
                                    <span
                                        className={`flex h-4.5 w-4.5 items-center justify-center rounded-[5px] border transition-colors sm:h-4 sm:w-4 ${
                                            block.checked
                                                ? "border-accent bg-accent text-accent-ink"
                                                : "border-border-strong bg-surface hover:border-accent"
                                        }`}
                                    >
                                        {block.checked ? (
                                            <Check className="h-3 w-3" aria-hidden="true" />
                                        ) : null}
                                    </span>
                                </button>

                                <div className="min-w-0 flex-1">
                                    {isEditing ? (
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                commitEdit(block.id);
                                            }}
                                            className="flex flex-col gap-2 sm:flex-row"
                                        >
                                            <input
                                                type="text"
                                                value={draftText}
                                                onChange={(e) => setDraftText(e.target.value)}
                                                aria-label={`Edit ${block.id} on ${device.label}`}
                                                data-testid={`edit-input-${device.id}-${block.id}`}
                                                className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-accent bg-surface px-2.5 py-1.5 text-base text-ink focus:outline-none sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-sm"
                                            />
                                            <div className="flex items-center gap-1.5">
                                                <Button type="submit" size="sm" variant="primary">
                                                    Save
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => setEditingBlockId(null)}
                                                >
                                                    Cancel
                                                </Button>
                                            </div>
                                        </form>
                                    ) : (
                                        <div className="flex items-start justify-between gap-2">
                                            <p
                                                className={`text-sm leading-snug ${
                                                    block.checked ? "line-through text-ink-muted" : "text-ink"
                                                }`}
                                                data-testid={`block-text-${device.id}-${block.id}`}
                                            >
                                                {block.text}
                                            </p>
                                            <button
                                                type="button"
                                                disabled={busy}
                                                onClick={() => startEditing(block)}
                                                data-testid={`edit-btn-${device.id}-${block.id}`}
                                                aria-label={`Edit ${block.text}`}
                                                className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded px-2 font-mono text-[0.68rem] text-ink-muted opacity-80 transition-colors hover:bg-surface-subtle hover:text-accent cursor-pointer sm:min-h-0 sm:py-0.5 sm:opacity-60 sm:group-hover/row:opacity-100"
                                            >
                                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                                Edit
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add new block form */}
            <form
                onSubmit={handleAddSubmit}
                className="flex items-center gap-2 border-t border-border bg-surface-subtle/40 px-4 py-2.5"
            >
                <input
                    type="text"
                    value={newBlockText}
                    onChange={(e) => setNewBlockText(e.target.value)}
                    placeholder={`Add item on ${device.label}…`}
                    aria-label={`Add household note on ${device.label}`}
                    data-testid={`add-input-${device.id}`}
                    className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:min-h-0 sm:text-xs"
                />
                <Button
                    type="submit"
                    size="sm"
                    variant="secondary"
                    disabled={busy || !newBlockText.trim()}
                    data-testid={`add-btn-${device.id}`}
                >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add
                </Button>
            </form>
        </section>
    );
}

export function LocalFirstSyncLab({ compact = false }: { compact?: boolean }) {
    const { setActiveDemoHandlers } = useStudioCommands();
    const [syncState, setSyncState] = useState<LocalSyncState | null>(null);
    const [mobileView, setMobileView] = useState<"both" | "mac" | "iphone">("both");
    const [showInternals, setShowInternals] = useState<boolean>(false);
    const [runtimeLabel, setRuntimeLabel] = useState<string>("Initializing Rust/WASM…");
    const [busy, setBusy] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const stateRef = useRef<LocalSyncState | null>(null);

    useEffect(() => {
        stateRef.current = syncState;
    }, [syncState]);

    const loadPreset = useCallback(async (preset: SyncPreset) => {
        setBusy(true);
        setError(null);
        try {
            const runtime = await getStudioWasmRuntime();
            setRuntimeLabel(
                runtime.runtime === "rust-wasm-worker"
                    ? `Rust/WASM Worker v${runtime.version}`
                    : `Rust/WASM Main v${runtime.version}`,
            );
            const next = await runtime.buildLocalSyncPreset(preset);
            stateRef.current = next;
            setSyncState(next);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to initialize Rust/WASM sync engine.");
        } finally {
            setBusy(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        void (async () => {
            try {
                const runtime = await getStudioWasmRuntime();
                const next = await runtime.buildLocalSyncPreset(DEFAULT_LOCAL_SYNC_PRESET);
                if (cancelled) {
                    return;
                }
                setRuntimeLabel(
                    runtime.runtime === "rust-wasm-worker"
                        ? `Rust/WASM Worker v${runtime.version}`
                        : `Rust/WASM Main v${runtime.version}`,
                );
                stateRef.current = next;
                setSyncState(next);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error ? err.message : "Failed to initialize Rust/WASM sync engine.",
                    );
                }
            } finally {
                if (!cancelled) {
                    setBusy(false);
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const dispatchAction = useCallback(async (action: LocalSyncAction) => {
        const current = stateRef.current;
        if (!current) {
            return;
        }
        setBusy(true);
        setError(null);
        try {
            const runtime = await getStudioWasmRuntime();
            let next = await runtime.applyLocalSyncAction(current, action);
            // When both devices are online and there are queued operations (from an online edit,
            // check-off, add, conflict resolution, or coming back online), propagate live via Hub.
            if (
                action.type !== "reconcile" &&
                next.devices.every((d) => d.online) &&
                next.metrics.pendingOpsTotal > 0
            ) {
                next = await runtime.applyLocalSyncAction(next, { type: "reconcile" });
            }
            stateRef.current = next;
            setSyncState(next);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to execute sync action.");
        } finally {
            setBusy(false);
        }
    }, []);

    const handleReconnectAndReconcile = useCallback(async () => {
        const current = stateRef.current;
        if (!current) {
            return;
        }
        setBusy(true);
        setError(null);
        try {
            const runtime = await getStudioWasmRuntime();
            const allOnline = current.devices.every((d) => d.online);
            const onlineState = allOnline
                ? current
                : await runtime.applyLocalSyncAction(current, { type: "toggle_link", online: true });
            const reconciled = await runtime.applyLocalSyncAction(onlineState, { type: "reconcile" });
            stateRef.current = reconciled;
            setSyncState(reconciled);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to reconcile devices.");
        } finally {
            setBusy(false);
        }
    }, []);

    const handleExportJson = useCallback(() => {
        const current = stateRef.current;
        if (!current) {
            return;
        }
        const blob = new Blob([JSON.stringify(current, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `mf-miller-local-sync-${current.preset}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }, []);

    useEffect(() => {
        if (compact) {
            return;
        }
        setActiveDemoHandlers({
            reset: () => {
                void loadPreset(DEFAULT_LOCAL_SYNC_PRESET);
            },
            exportJson: handleExportJson,
        });
        return () => setActiveDemoHandlers(undefined);
    }, [compact, handleExportJson, loadPreset, setActiveDemoHandlers]);

    const allOnline = syncState ? syncState.devices.every((d) => d.online) : false;
    const fingerprintsMatch =
        syncState !== null &&
        syncState.devices.length >= 2 &&
        syncState.devices[0]?.stateFingerprint === syncState.devices[1]?.stateFingerprint;

    return (
        <div className="glass-panel overflow-hidden rounded-2xl" data-testid="local-first-sync-lab">
            {/* Clean Homeberry workbench header */}
            <div className="space-y-4 border-b border-border bg-surface/55 px-4 py-4 sm:px-6 sm:py-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                        <img
                            src="/products/homeberry/symbol.svg"
                            alt="Homeberry mark"
                            width={24}
                            height={24}
                            className="shrink-0 rounded"
                        />
                        <span className="font-editorial text-base font-semibold text-ink">
                            Homeberry Sync
                        </span>
                        <Badge tone="neutral" data-testid="sync-runtime-badge">
                            {!syncState ? <StudioSpinner size={11} label="Booting sync runtime" /> : null}
                            {runtimeLabel}
                        </Badge>
                        {syncState ? (
                            <Badge
                                tone={syncState.metrics.converged ? "accent" : "copper"}
                                data-testid="sync-convergence-badge"
                            >
                                {syncState.metrics.converged ? (
                                    <>
                                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                        Converged
                                    </>
                                ) : (
                                    <>
                                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                        Diverged · {syncState.metrics.pendingOpsTotal} pending
                                    </>
                                )}
                            </Badge>
                        ) : null}
                        {syncState && syncState.metrics.activeConflicts > 0 ? (
                            <Badge tone="copper" data-testid="sync-conflicts-badge">
                                {syncState.metrics.activeConflicts} conflict{" "}
                                {syncState.metrics.activeConflicts === 1 ? "copy" : "copies"} preserved
                            </Badge>
                        ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant={syncState?.metrics.converged && allOnline ? "secondary" : "primary"}
                            disabled={busy || !syncState}
                            onClick={() => void handleReconnectAndReconcile()}
                            data-testid="sync-reconcile-btn"
                            className="w-full sm:w-auto"
                        >
                            {busy ? (
                                <StudioSpinner
                                    size={14}
                                    className="text-accent-ink"
                                    label="Syncing devices"
                                />
                            ) : syncState?.metrics.converged && allOnline ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                            ) : (
                                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {syncState?.metrics.converged && allOnline
                                ? "Live Sync On"
                                : allOnline
                                  ? "Sync Devices"
                                  : "Sync via Hub"}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={busy || !syncState}
                            onClick={() => void dispatchAction({ type: "toggle_link", online: !allOnline })}
                            data-testid="sync-toggle-link-btn"
                        >
                            {allOnline ? (
                                <>
                                    <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                                    Go Offline
                                </>
                            ) : (
                                <>
                                    <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                                    Go Online
                                </>
                            )}
                        </Button>
                        {!compact ? (
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                disabled={busy}
                                onClick={() => void loadPreset(DEFAULT_LOCAL_SYNC_PRESET)}
                                data-testid="sync-reset-btn"
                            >
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                Reset
                            </Button>
                        ) : null}
                    </div>
                </div>

                {/* Compact scenario selector pills */}
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sync scenarios">
                    <span className="mr-1 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink-muted">
                        Scenario:
                    </span>
                    {PRESET_OPTIONS.map((preset) => {
                        const active = syncState?.preset === preset.id;
                        return (
                            <button
                                key={preset.id}
                                type="button"
                                disabled={busy}
                                onClick={() => void loadPreset(preset.id)}
                                data-testid={`sync-preset-${preset.id}`}
                                className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                                    active
                                        ? "border-accent-border bg-accent-soft text-accent"
                                        : "border-border bg-surface/60 text-ink-secondary hover:border-border-strong hover:text-ink"
                                }`}
                            >
                                {preset.label}
                            </button>
                        );
                    })}
                </div>

                {/* Single plain-English guidance line */}
                {syncState ? (
                    <p className="rounded-xl border border-border/80 bg-bg/55 px-3.5 py-2.5 text-sm leading-relaxed text-ink-secondary">
                        {describeSituation(syncState, allOnline)}
                    </p>
                ) : null}
            </div>

            <IndeterminateBar active={busy || !syncState} />

            {error ? (
                <StatusNotice
                    tone="warning"
                    role="alert"
                    aria-live="assertive"
                    className="rounded-none border-x-0 border-t-0 text-xs"
                >
                    {error}
                </StatusNotice>
            ) : null}

            {/* Workbench body */}
            {syncState ? (
                <div className="studio-panel-enter p-4 sm:p-6 space-y-5">
                    {/* Clear 3-node Homeberry Hub topology bar */}
                    <div className="flex flex-col items-stretch justify-between gap-2.5 rounded-xl border border-border bg-bg/45 px-4 py-3 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-2 text-xs font-medium text-ink">
                            <span
                                className={`h-2 w-2 rounded-full ${
                                    syncState.devices[0]?.online ? "bg-accent" : "bg-copper"
                                }`}
                                aria-hidden="true"
                            />
                            <span>Kitchen Mac</span>
                            <span className="font-mono text-[0.68rem] text-ink-muted">
                                ({syncState.devices[0]?.online ? "online" : "offline"})
                            </span>
                        </div>

                        <div className="flex items-center gap-2 font-mono text-[0.68rem] text-ink-secondary sm:justify-center">
                            <span
                                className={`hidden h-px w-8 sm:block ${
                                    allOnline ? "bg-accent/60" : "border-t border-dashed border-copper/70"
                                }`}
                                aria-hidden="true"
                            />
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-ink">
                                <Lock className="h-3 w-3 text-accent" aria-hidden="true" />
                                <span>Homeberry Hub · HBSYNC01</span>
                                <span aria-hidden="true" className="text-border-strong">
                                    ·
                                </span>
                                <span
                                    className={fingerprintsMatch ? "text-accent" : "text-copper"}
                                    data-testid="sync-fingerprint-status"
                                >
                                    {fingerprintsMatch ? "Identical" : "Diverged"}
                                </span>
                            </span>
                            <span
                                className={`hidden h-px w-8 sm:block ${
                                    allOnline ? "bg-accent/60" : "border-t border-dashed border-copper/70"
                                }`}
                                aria-hidden="true"
                            />
                        </div>

                        <div className="flex items-center gap-2 text-xs font-medium text-ink sm:justify-end">
                            <span
                                className={`h-2 w-2 rounded-full ${
                                    syncState.devices[1]?.online ? "bg-accent" : "bg-copper"
                                }`}
                                aria-hidden="true"
                            />
                            <span>Pocket iPhone</span>
                            <span className="font-mono text-[0.68rem] text-ink-muted">
                                ({syncState.devices[1]?.online ? "online" : "offline"})
                            </span>
                        </div>
                    </div>

                    {/* Mobile thumb replica focus switcher */}
                    <div
                        className="grid grid-cols-3 overflow-hidden rounded-xl border border-border bg-surface/80 p-1 lg:hidden"
                        role="group"
                        aria-label="Filter visible devices"
                    >
                        {(
                            [
                                ["both", "Both"],
                                ["mac", "Mac"],
                                ["iphone", "iPhone"],
                            ] as const
                        ).map(([viewKey, label]) => (
                            <button
                                key={viewKey}
                                type="button"
                                onClick={() => setMobileView(viewKey)}
                                aria-pressed={mobileView === viewKey}
                                className={`min-h-[40px] rounded-lg px-2 font-mono text-xs font-medium transition-all cursor-pointer ${
                                    mobileView === viewKey
                                        ? "border border-accent-border bg-accent-fill text-accent-ink"
                                        : "text-ink-secondary hover:text-ink"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {/* Two calm Homeberry device panes */}
                    <div className="grid gap-5 lg:grid-cols-2">
                        {syncState.devices.map((device) => (
                            <div
                                key={device.id}
                                className={
                                    mobileView === "both" || mobileView === device.id
                                        ? "min-w-0"
                                        : "hidden min-w-0 lg:block"
                                }
                            >
                                <DevicePane
                                    device={device}
                                    busy={busy}
                                    onAction={(action) => void dispatchAction(action)}
                                />
                            </div>
                        ))}
                    </div>

                    {/* Progressive disclosure: Protocol Internals & Event Log */}
                    {!compact ? (
                        <div className="overflow-hidden rounded-xl border border-border bg-surface/70">
                            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                                <button
                                    type="button"
                                    onClick={() => setShowInternals((prev) => !prev)}
                                    aria-expanded={showInternals}
                                    className="inline-flex items-center gap-2 font-mono text-xs text-ink-secondary transition-colors hover:text-ink cursor-pointer"
                                >
                                    <ChevronDown
                                        className={`h-4 w-4 transition-transform duration-200 ${
                                            showInternals ? "rotate-180" : ""
                                        }`}
                                        aria-hidden="true"
                                    />
                                    <span>
                                        Protocol Inspector · Lamport Clocks, Outboxes &amp; Event Log (
                                        {syncState.mergeLog.length})
                                    </span>
                                </button>

                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    disabled={!syncState}
                                    onClick={handleExportJson}
                                >
                                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                    Export JSON
                                </Button>
                            </div>

                            {showInternals ? (
                                <div className="border-t border-border p-4 space-y-4">
                                    {/* Per-device clocks, fingerprints & outboxes */}
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {syncState.devices.map((device) => (
                                            <div
                                                key={device.id}
                                                className="rounded-lg border border-border bg-bg/50 p-3.5 space-y-2 font-mono text-xs"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-medium text-ink">
                                                        {device.label}
                                                    </span>
                                                    <span
                                                        className="text-ink-muted tabular-nums"
                                                        data-testid={`clock-${device.id}`}
                                                    >
                                                        Lamport t={device.lamportClock}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between gap-2 text-[0.7rem] text-ink-muted">
                                                    <span>FNV-1a Fingerprint</span>
                                                    <span
                                                        className={
                                                            fingerprintsMatch ? "text-accent" : "text-copper"
                                                        }
                                                        data-testid={`fingerprint-${device.id}`}
                                                    >
                                                        {device.stateFingerprint.slice(0, 12)}
                                                    </span>
                                                </div>
                                                <div className="border-t border-border/70 pt-2">
                                                    <div
                                                        className="text-[0.66rem] uppercase tracking-wider text-ink-muted"
                                                        data-testid={`outbox-count-${device.id}`}
                                                    >
                                                        Encrypted Outbox ({device.outbox.length})
                                                    </div>
                                                    {device.outbox.length === 0 ? (
                                                        <p className="mt-1 text-[0.7rem] text-ink-muted">
                                                            Empty — all writes synced.
                                                        </p>
                                                    ) : (
                                                        <ul className="mt-1 space-y-1">
                                                            {device.outbox.map((op) => (
                                                                <li
                                                                    key={op.opId}
                                                                    className="flex items-center justify-between gap-2 text-[0.7rem] text-ink-secondary"
                                                                >
                                                                    <span className="truncate">
                                                                        <span className="text-copper">
                                                                            {op.opId}
                                                                        </span>{" "}
                                                                        · {summarizeOperation(op)}
                                                                    </span>
                                                                    <span className="shrink-0 text-ink-muted">
                                                                        t={op.lamport}
                                                                    </span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Metrics strip */}
                                    <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border text-xs">
                                        <div className="bg-surface px-3 py-2">
                                            <dt className="font-mono text-[0.64rem] uppercase tracking-wider text-ink-muted">
                                                Reconciliations
                                            </dt>
                                            <dd className="mt-0.5 font-mono text-sm font-medium text-ink">
                                                {syncState.metrics.reconciliations}
                                            </dd>
                                        </div>
                                        <div className="bg-surface px-3 py-2">
                                            <dt className="font-mono text-[0.64rem] uppercase tracking-wider text-ink-muted">
                                                Clean Auto-Merges
                                            </dt>
                                            <dd className="mt-0.5 font-mono text-sm font-medium text-accent">
                                                {syncState.metrics.autoMerges}
                                            </dd>
                                        </div>
                                        <div className="bg-surface px-3 py-2">
                                            <dt className="font-mono text-[0.64rem] uppercase tracking-wider text-ink-muted">
                                                Conflict Copies
                                            </dt>
                                            <dd className="mt-0.5 font-mono text-sm font-medium text-copper">
                                                {syncState.metrics.conflictCopiesCreated}
                                            </dd>
                                        </div>
                                    </dl>

                                    {/* Causal Event Log */}
                                    <div className="max-h-60 overflow-y-auto divide-y divide-border rounded-lg border border-border bg-bg/40">
                                        {[...syncState.mergeLog].reverse().map((entry) => (
                                            <div
                                                key={entry.seq}
                                                className="grid gap-1.5 px-3.5 py-2.5 text-xs sm:grid-cols-12 sm:items-baseline"
                                            >
                                                <div className="flex items-center gap-2 sm:col-span-3">
                                                    <span className="font-mono text-[0.68rem] text-ink-muted tabular-nums">
                                                        t={entry.lamport}
                                                    </span>
                                                    <Badge tone={logTone(entry.severity)}>
                                                        {logLabel(entry.severity)}
                                                    </Badge>
                                                </div>
                                                <div className="sm:col-span-9">
                                                    <p className="font-medium text-ink">
                                                        <span className="font-mono text-[0.7rem] text-ink-muted">
                                                            [{entry.actor}]
                                                        </span>{" "}
                                                        {entry.summary}
                                                    </p>
                                                    <p className="mt-0.5 text-ink-secondary">
                                                        {entry.detail}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-ink-muted">
                            <span>
                                Live Rust/WASM two-device workbench modeled on{" "}
                                <Link
                                    href="/open-works/homeberry-sync"
                                    className="text-accent hover:underline"
                                >
                                    homeberry-sync
                                </Link>{" "}
                                and{" "}
                                <Link
                                    href="/open-works/homeberry-hub"
                                    className="text-accent hover:underline"
                                >
                                    homeberry-hub
                                </Link>
                                .
                            </span>
                            <Link
                                href="/lab/local-first-sync"
                                className="font-mono text-accent hover:underline underline-offset-4"
                            >
                                Open full workbench →
                            </Link>
                        </div>
                    )}
                </div>
            ) : (
                <SyncWorkbenchSkeleton />
            )}
        </div>
    );
}
