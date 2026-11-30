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
    Download,
    Laptop,
    Plus,
    RotateCcw,
    Smartphone,
    Wifi,
    WifiOff,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { IndeterminateBar, StudioSpinner, SyncWorkbenchSkeleton } from "@/components/ui/loaders";
import { Badge, Button } from "@/components/ui/primitives";
import { useStudioCommands } from "@/providers/AppProviders";

const PRESET_OPTIONS: Array<{
    id: SyncPreset;
    label: string;
    detail: string;
}> = [
    {
        id: "concurrent_same_block_conflict",
        label: "Concurrent Conflict",
        detail: "Both devices edit block b2 offline from the same base revision.",
    },
    {
        id: "orthogonal_field_merge",
        label: "Orthogonal Fields",
        detail: "Mac edits text while iPhone checks off the same item offline.",
    },
    {
        id: "clean_offline_merge",
        label: "Clean Offline Merge",
        detail: "Non-overlapping edit on Mac plus a new item added on iPhone.",
    },
    {
        id: "fresh_baseline",
        label: "Fresh Baseline",
        detail: "Both devices online and converged at Lamport clock t=3.",
    },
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

interface DevicePaneProps {
    device: SyncDeviceReplica;
    convergedFingerprint: boolean;
    busy: boolean;
    onAction: (action: LocalSyncAction) => void;
}

function DevicePane({ device, convergedFingerprint, busy, onAction }: DevicePaneProps) {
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
            className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface/90 shadow-[var(--shadow-subtle)]"
        >
            {/* Device masthead */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle px-3.5 py-2.5 sm:px-4 sm:py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                    <DeviceIcon className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                    <div className="min-w-0">
                        <h3 className="truncate text-sm font-medium text-ink">{device.label}</h3>
                        <p className="truncate font-mono text-[0.68rem] text-ink-muted">
                            replica: {device.id} · local SQLite store
                        </p>
                    </div>
                </div>

                <Button
                    type="button"
                    size="sm"
                    variant={device.online ? "secondary" : "subtle"}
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
                >
                    {device.online ? (
                        <>
                            <Wifi className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                            Online
                        </>
                    ) : (
                        <>
                            <WifiOff className="h-3.5 w-3.5 text-copper" aria-hidden="true" />
                            Offline
                        </>
                    )}
                </Button>
            </div>

            {/* Telemetry strip */}
            <div className="grid grid-cols-3 divide-x divide-border border-b border-border bg-surface text-xs">
                <div className="min-w-0 px-2.5 py-2 sm:px-3">
                    <span className="block truncate font-mono text-[0.6rem] uppercase tracking-wider text-ink-muted sm:text-[0.64rem]">
                        Lamport
                    </span>
                    <span
                        className="font-mono text-xs font-medium tabular-nums text-ink"
                        data-testid={`clock-${device.id}`}
                    >
                        t = {device.lamportClock}
                    </span>
                </div>
                <div className="min-w-0 px-2.5 py-2 sm:px-3">
                    <span className="block truncate font-mono text-[0.6rem] uppercase tracking-wider text-ink-muted sm:text-[0.64rem]">
                        Outbox
                    </span>
                    <span
                        className={`font-mono text-xs font-medium tabular-nums ${
                            device.outbox.length > 0 ? "text-copper" : "text-ink-secondary"
                        }`}
                        data-testid={`outbox-count-${device.id}`}
                    >
                        {device.outbox.length} {device.outbox.length === 1 ? "op" : "ops"}
                    </span>
                </div>
                <div className="min-w-0 px-2.5 py-2 sm:px-3">
                    <span className="block truncate font-mono text-[0.6rem] uppercase tracking-wider text-ink-muted sm:text-[0.64rem]">
                        FNV-1a
                    </span>
                    <span
                        className={`block truncate font-mono text-[0.7rem] tabular-nums sm:text-xs ${
                            convergedFingerprint ? "text-accent" : "text-copper"
                        }`}
                        title={device.stateFingerprint}
                        data-testid={`fingerprint-${device.id}`}
                    >
                        {device.stateFingerprint.slice(0, 10)}
                    </span>
                </div>
            </div>

            {/* Document blocks */}
            <div className="flex-1 divide-y divide-border">
                {visibleBlocks.map((block) => {
                    const isConflict = block.conflictOf !== null;
                    const isEditing = editingBlockId === block.id;

                    if (isConflict) {
                        return (
                            <div
                                key={block.id}
                                data-testid={`conflict-block-${device.id}-${block.id}`}
                                className="border-l-2 border-l-copper bg-copper-soft/55 px-4 py-3 space-y-2"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-wider text-copper">
                                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                                        Conflict copy · preserved from {block.textBy} (t={block.textLamport})
                                    </div>
                                    <span className="font-mono text-[0.66rem] text-ink-muted">
                                        parent: {block.conflictOf}
                                    </span>
                                </div>
                                <p className="text-sm text-ink leading-snug">{block.text}</p>
                                <div className="flex flex-wrap items-center gap-2 pt-1">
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
                        <div key={block.id} className="px-3.5 py-3 space-y-1.5 sm:px-4">
                            <div className="flex items-start gap-2.5">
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
                                    className="-m-2.5 flex h-10 w-10 shrink-0 items-center justify-center cursor-pointer sm:-m-1 sm:h-7 sm:w-7"
                                >
                                    <span
                                        className={`flex h-4.5 w-4.5 items-center justify-center rounded-[2px] border transition-colors sm:h-4 sm:w-4 ${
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
                                                className="min-h-[42px] min-w-0 flex-1 rounded-[var(--radius-xs)] border border-accent bg-surface px-2.5 py-1.5 text-base text-ink focus:outline-none sm:min-h-0 sm:px-2 sm:py-1 sm:text-sm"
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
                                                className="-my-1.5 -mr-2 inline-flex min-h-[36px] shrink-0 items-center px-2 font-mono text-[0.72rem] text-ink-muted hover:text-accent hover:underline underline-offset-2 cursor-pointer sm:my-0 sm:mr-0 sm:min-h-0 sm:px-0 sm:text-[0.68rem]"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    )}

                                    <p className="mt-1 font-mono text-[0.66rem] text-ink-muted tabular-nums">
                                        {block.id} · r{block.textRevision} · text by {block.textBy} (t=
                                        {block.textLamport}) · status by {block.checkedBy} (t=
                                        {block.checkedLamport})
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add new block form */}
            <form
                onSubmit={handleAddSubmit}
                className="flex items-center gap-2 border-t border-border bg-surface-subtle/60 px-3.5 py-2.5 sm:px-4"
            >
                <input
                    type="text"
                    value={newBlockText}
                    onChange={(e) => setNewBlockText(e.target.value)}
                    placeholder={`Add note on ${device.label}…`}
                    aria-label={`Add household note on ${device.label}`}
                    data-testid={`add-input-${device.id}`}
                    className="min-h-[42px] min-w-0 flex-1 rounded-[var(--radius-xs)] border border-border bg-surface px-2.5 py-1.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:min-h-0 sm:text-xs"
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

            {/* Local outbox inspector */}
            <div className="border-t border-border bg-surface-subtle px-4 py-2.5">
                <p className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-muted">
                    Local Outbox ({device.outbox.length})
                </p>
                {device.outbox.length === 0 ? (
                    <p className="mt-1 font-mono text-[0.7rem] text-ink-muted">
                        Empty — all local writes acknowledged.
                    </p>
                ) : (
                    <ul className="mt-1.5 space-y-1">
                        {device.outbox.map((op) => (
                            <li
                                key={op.opId}
                                className="flex items-center justify-between gap-2 font-mono text-[0.7rem] text-ink-secondary"
                            >
                                <span className="truncate">
                                    <span className="text-copper">{op.opId}</span> · {summarizeOperation(op)}
                                </span>
                                <span className="shrink-0 text-ink-muted tabular-nums">t={op.lamport}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}

export function LocalFirstSyncLab({ compact = false }: { compact?: boolean }) {
    const { setActiveDemoHandlers } = useStudioCommands();
    const [syncState, setSyncState] = useState<LocalSyncState | null>(null);
    const [mobileView, setMobileView] = useState<"both" | "mac" | "iphone">("both");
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
            const next = await runtime.applyLocalSyncAction(current, action);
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
            {/* Top instrument bar */}
            <div className="flex flex-col gap-4 border-b border-border bg-surface/50 px-4 py-4 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="accent" data-testid="sync-runtime-badge">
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
                                        Diverged · {syncState.metrics.pendingOpsTotal} queued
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

                    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                        <Button
                            type="button"
                            size="sm"
                            variant="primary"
                            disabled={busy || !syncState}
                            onClick={() => void handleReconnectAndReconcile()}
                            data-testid="sync-reconcile-btn"
                            className="w-full sm:order-2 sm:w-auto"
                        >
                            {busy ? (
                                <StudioSpinner
                                    size={14}
                                    className="text-accent-ink"
                                    label="Reconciling replicas"
                                />
                            ) : (
                                <ArrowLeftRight className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                            )}
                            {allOnline ? "Reconcile Devices" : "Reconnect & Reconcile"}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={busy || !syncState}
                            onClick={() => void dispatchAction({ type: "toggle_link", online: !allOnline })}
                            data-testid="sync-toggle-link-btn"
                            className="flex-1 sm:order-1 sm:flex-none"
                        >
                            {allOnline ? (
                                <>
                                    <WifiOff className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                                    Partition Offline
                                </>
                            ) : (
                                <>
                                    <Wifi className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                                    Restore Link
                                </>
                            )}
                        </Button>
                        {!compact ? (
                            <>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    disabled={busy}
                                    onClick={() => void loadPreset(DEFAULT_LOCAL_SYNC_PRESET)}
                                    data-testid="sync-reset-btn"
                                    className="sm:order-3"
                                >
                                    <RotateCcw className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                                    Reset
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    disabled={!syncState}
                                    onClick={handleExportJson}
                                    className="sm:order-4"
                                >
                                    <Download className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                                    Export JSON
                                </Button>
                            </>
                        ) : null}
                    </div>
                </div>

                {/* Preset bar */}
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2 lg:grid-cols-4">
                    {PRESET_OPTIONS.map((preset) => {
                        const active = syncState?.preset === preset.id;
                        return (
                            <button
                                key={preset.id}
                                type="button"
                                disabled={busy}
                                onClick={() => void loadPreset(preset.id)}
                                data-testid={`sync-preset-${preset.id}`}
                                className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer sm:px-3 ${
                                    active
                                        ? "border-accent/60 bg-accent-soft text-ink shadow-[inset_0_1px_0_var(--glass-highlight)]"
                                        : "border-border bg-surface/60 text-ink-secondary hover:border-border-strong hover:text-ink"
                                }`}
                            >
                                <span className="block font-mono text-[0.68rem] font-medium uppercase tracking-wider sm:text-[0.72rem]">
                                    {preset.label}
                                </span>
                                <span className="mt-0.5 hidden text-xs leading-snug text-ink-muted sm:block">
                                    {preset.detail}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <IndeterminateBar active={busy || !syncState} />

            {error ? (
                <div
                    role="alert"
                    className="border-b border-copper-border bg-copper-soft px-4 py-3 text-xs text-copper"
                >
                    {error}
                </div>
            ) : null}

            {/* Two-replica workbench */}
            {syncState ? (
                <div className="studio-panel-enter p-4 sm:p-5 space-y-5">
                    {/* Mobile thumb replica focus switcher */}
                    <div
                        className="grid grid-cols-3 overflow-hidden rounded-xl border border-border bg-surface/80 p-1 lg:hidden"
                        role="group"
                        aria-label="Filter visible devices"
                    >
                        {(
                            [
                                ["both", "Both Devices"],
                                ["mac", "Kitchen Mac"],
                                ["iphone", "Pocket iPhone"],
                            ] as const
                        ).map(([viewKey, label]) => (
                            <button
                                key={viewKey}
                                type="button"
                                onClick={() => setMobileView(viewKey)}
                                aria-pressed={mobileView === viewKey}
                                className={`min-h-[44px] rounded-lg px-2 font-mono text-xs font-medium transition-all cursor-pointer ${
                                    mobileView === viewKey
                                        ? "border border-accent-border bg-accent-fill text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                                        : "text-ink-secondary hover:text-ink"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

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
                                    convergedFingerprint={fingerprintsMatch}
                                    busy={busy}
                                    onAction={(action) => void dispatchAction(action)}
                                />
                            </div>
                        ))}
                    </div>

                    {/* Metrics ledger strip */}
                    <dl className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
                        <div className="bg-surface px-3.5 py-2.5">
                            <dt className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-muted">
                                Reconciliations
                            </dt>
                            <dd className="mt-0.5 font-mono text-base font-medium tabular-nums text-ink">
                                {syncState.metrics.reconciliations}
                            </dd>
                        </div>
                        <div className="bg-surface px-3.5 py-2.5">
                            <dt className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-muted">
                                Clean Auto-Merges
                            </dt>
                            <dd className="mt-0.5 font-mono text-base font-medium tabular-nums text-accent">
                                {syncState.metrics.autoMerges}
                            </dd>
                        </div>
                        <div className="bg-surface px-3.5 py-2.5">
                            <dt className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-muted">
                                Conflict Copies Created
                            </dt>
                            <dd className="mt-0.5 font-mono text-base font-medium tabular-nums text-copper">
                                {syncState.metrics.conflictCopiesCreated}
                            </dd>
                        </div>
                        <div className="bg-surface px-3.5 py-2.5">
                            <dt className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-muted">
                                Fingerprint Match
                            </dt>
                            <dd
                                className={`mt-0.5 font-mono text-base font-medium ${
                                    fingerprintsMatch ? "text-accent" : "text-copper"
                                }`}
                                data-testid="sync-fingerprint-status"
                            >
                                {fingerprintsMatch ? "Identical" : "Diverged"}
                            </dd>
                        </div>
                    </dl>

                    {!compact ? (
                        <section
                            aria-label="Causal merge audit log"
                            className="border border-border bg-surface"
                        >
                            <div className="flex items-center justify-between border-b border-border bg-surface-subtle px-4 py-2.5">
                                <h3 className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                                    Causal Sync &amp; Reconciliation Log
                                </h3>
                                <span className="font-mono text-[0.7rem] text-ink-muted tabular-nums">
                                    {syncState.mergeLog.length} entries
                                </span>
                            </div>
                            <div className="max-h-72 overflow-y-auto divide-y divide-border">
                                {[...syncState.mergeLog].reverse().map((entry) => (
                                    <div
                                        key={entry.seq}
                                        className="grid gap-1.5 px-4 py-2.5 text-xs sm:grid-cols-12 sm:items-baseline"
                                    >
                                        <div className="flex items-center gap-2 sm:col-span-3">
                                            <span className="font-mono text-[0.7rem] text-ink-muted tabular-nums">
                                                t={entry.lamport}
                                            </span>
                                            <Badge tone={logTone(entry.severity)}>
                                                {logLabel(entry.severity)}
                                            </Badge>
                                        </div>
                                        <div className="sm:col-span-9">
                                            <p className="font-medium text-ink">
                                                <span className="font-mono text-[0.72rem] text-ink-muted">
                                                    [{entry.actor}]
                                                </span>{" "}
                                                {entry.summary}
                                            </p>
                                            <p className="mt-0.5 text-ink-secondary">{entry.detail}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-ink-muted">
                            <span>
                                Showing live Rust/WASM two-device workbench. Open the dedicated view for the
                                full causal merge log and mathematical notes.
                            </span>
                            <Link
                                href="/lab/local-first-sync"
                                className="font-mono text-accent hover:underline underline-offset-4"
                            >
                                Inspect full merge log →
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
