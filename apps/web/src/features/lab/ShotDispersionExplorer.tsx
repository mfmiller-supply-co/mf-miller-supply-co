"use client";

import * as Tabs from "@radix-ui/react-tabs";
import type {
    ClubComparisonRow,
    ShotDispersionInput,
    ShotDispersionOutput,
    ZoneKind,
} from "@studio/contracts";
import {
    DEFAULT_SHOT_DISPERSION_INPUT,
    getStudioWasmRuntime,
    parseShotDispersionParams,
    serializeShotDispersionParams,
    STANDARD_CLUB_BAG,
} from "@studio/wasm";
import { useForm } from "@tanstack/react-form";
import { useDebouncedValue } from "@tanstack/react-pacer";
import { useQuery } from "@tanstack/react-query";
import {
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    type SortingState,
    useReactTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ArrowUpDown, Crosshair, Download, Link2, RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { IndeterminateBar, SkeletonBlock, StudioSpinner } from "@/components/ui/loaders";
import { Button } from "@/components/ui/primitives";
import { useStudioCommands } from "@/providers/AppProviders";
import { usePreferencesStore } from "@/stores/preferences-store";

const PRESET_OPTIONS: Array<{
    id: ShotDispersionInput["preset"];
    label: string;
    detail: string;
}> = [
    {
        id: "water_right_bunker_left",
        label: "Water Right / Bunker Left",
        detail: "Asymmetric penalty right with forgiving greenside sand left.",
    },
    {
        id: "peninsula_green",
        label: "Peninsula Green",
        detail: "Water guarding left, right, and long with bailout short.",
    },
    {
        id: "forced_carry",
        label: "Forced Carry & Right OB",
        detail: "Front creek requiring full carry plus out-of-bounds right.",
    },
    {
        id: "open_green",
        label: "Open Approach",
        detail: "Single front-right bunker with generous surrounding turf.",
    },
];

function formatPct(value: number): string {
    return `${(value * 100).toFixed(1)}%`;
}

function zoneFill(kind: ZoneKind): string {
    switch (kind) {
        case "green":
            return "var(--viz-green-fill)";
        case "water":
            return "var(--viz-water-fill)";
        case "bunker":
            return "var(--viz-bunker-fill)";
        case "out_of_bounds":
            return "var(--viz-ob-fill)";
        default:
            return "transparent";
    }
}

function zoneStroke(kind: ZoneKind): string {
    switch (kind) {
        case "green":
            return "var(--viz-green)";
        case "water":
            return "var(--viz-water)";
        case "bunker":
            return "var(--viz-bunker)";
        case "out_of_bounds":
            return "var(--viz-ob)";
        default:
            return "var(--border)";
    }
}

function zoneLabel(kind: ZoneKind): string {
    switch (kind) {
        case "green":
            return "Green";
        case "bunker":
            return "Bunker";
        case "water":
            return "Water";
        case "out_of_bounds":
            return "OB";
        case "rough":
            return "Rough";
    }
}

const clubColumnHelper = createColumnHelper<ClubComparisonRow>();

const CLUB_COMPARISON_COLUMNS = [
    clubColumnHelper.accessor("name", {
        header: "Club",
        cell: (info) => <span className="font-medium text-ink">{info.getValue()}</span>,
    }),
    clubColumnHelper.accessor("carryYards", {
        header: "Carry",
        cell: (info) => <span className="font-mono tabular-nums">{info.getValue()} yd</span>,
    }),
    clubColumnHelper.accessor("greenProbability", {
        header: "Green %",
        cell: (info) => (
            <span className="font-mono tabular-nums text-accent">{formatPct(info.getValue())}</span>
        ),
    }),
    clubColumnHelper.accessor("penaltyProbability", {
        header: "Penalty %",
        cell: (info) => (
            <span className="font-mono tabular-nums text-copper">{formatPct(info.getValue())}</span>
        ),
    }),
    clubColumnHelper.accessor("expectedStrokes", {
        header: "Exp. Strokes",
        cell: (info) => (
            <span className="font-mono font-medium tabular-nums">{info.getValue().toFixed(3)}</span>
        ),
    }),
    clubColumnHelper.accessor("optimalAimLateralYards", {
        header: "Opt. Aim",
        cell: (info) => {
            const v = info.getValue();
            const dir = v === 0 ? "Pin" : v < 0 ? `${Math.abs(v)} yd L` : `${v} yd R`;
            return <span className="font-mono tabular-nums text-ink-secondary">{dir}</span>;
        },
    }),
];

export function ShotDispersionExplorer({ compact = false }: { compact?: boolean }) {
    const { executeCommand, setActiveDemoHandlers } = useStudioCommands();
    const persistedPreset = usePreferencesStore((s) => s.labPreset);
    const setPersistedPreset = usePreferencesStore((s) => s.setLabPreset);

    const [scenario, setScenario] = useState<ShotDispersionInput>(() => ({
        ...DEFAULT_SHOT_DISPERSION_INPUT,
        preset: persistedPreset,
    }));

    // Read shareable URL query params on mount for full Lab view
    useEffect(() => {
        if (compact || typeof window === "undefined") {
            return;
        }
        const params = new URLSearchParams(window.location.search);
        if (params.size > 0) {
            setScenario(parseShotDispersionParams(params));
        }
    }, [compact]);

    const form = useForm({
        defaultValues: scenario,
        onSubmit: ({ value }) => {
            setScenario(value);
        },
    });

    const [debouncedScenario] = useDebouncedValue(scenario, { wait: 60 });

    const [showSamples, setShowSamples] = useState(true);
    const [showHeatmap, setShowHeatmap] = useState(true);
    const [clubSorting, setClubSorting] = useState<SortingState>([{ id: "expectedStrokes", desc: false }]);

    const updateField = useCallback(
        <K extends keyof ShotDispersionInput>(key: K, value: ShotDispersionInput[K]) => {
            form.setFieldValue(key, value as never);
            setScenario((prev) => {
                const next = { ...prev, [key]: value };
                if (key === "preset") {
                    setPersistedPreset(value as ShotDispersionInput["preset"]);
                }
                return next;
            });
        },
        [form, setPersistedPreset],
    );

    const evaluationQuery = useQuery({
        queryKey: ["wasm-shot-dispersion", debouncedScenario],
        queryFn: async () => {
            const runtime = await getStudioWasmRuntime();
            const output = await runtime.evaluateShotDispersion(debouncedScenario);
            return { output, runtimeKind: runtime.runtime, version: runtime.version };
        },
        placeholderData: (prev) => prev,
    });

    const clubsQuery = useQuery({
        queryKey: [
            "wasm-club-comparison",
            debouncedScenario.targetDistanceYards,
            debouncedScenario.correlation,
            debouncedScenario.aimLateralYards,
            debouncedScenario.greenWidthYards,
            debouncedScenario.greenDepthYards,
            debouncedScenario.preset,
        ],
        queryFn: async () => {
            const runtime = await getStudioWasmRuntime();
            return runtime.compareClubs(debouncedScenario, STANDARD_CLUB_BAG);
        },
        enabled: !compact,
        placeholderData: (prev) => prev,
    });

    const output: ShotDispersionOutput | undefined = evaluationQuery.data?.output;

    const handleReset = useCallback(() => {
        const next = { ...DEFAULT_SHOT_DISPERSION_INPUT };
        form.reset(next);
        setScenario(next);
        setPersistedPreset(next.preset);
        if (!compact && typeof window !== "undefined") {
            window.history.replaceState(null, "", window.location.pathname);
        }
    }, [compact, form, setPersistedPreset]);

    const handleExportJson = useCallback(() => {
        if (!output) {
            return;
        }
        const payload = {
            schemaVersion: "1.0.0",
            demo: "shot-dispersion-explorer",
            exportedAt: new Date().toISOString(),
            input: scenario,
            summary: {
                meanPoint: output.meanPoint,
                rmsRadiusYards: output.rmsRadiusYards,
                probabilities: output.probabilities,
                expectedStrokes: output.expectedStrokes,
                optimalAimLateralYards: output.optimalAimLateralYards,
                optimalExpectedStrokes: output.optimalExpectedStrokes,
                ellipses: output.ellipses,
            },
            sampleCount: output.samples.length,
        };
        const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `shot-dispersion-${scenario.preset}-seed-${scenario.seed}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }, [output, scenario]);

    const handleApplyOptimalAim = useCallback(() => {
        if (!output) {
            return;
        }
        updateField("aimLateralYards", output.optimalAimLateralYards);
    }, [output, updateField]);

    const handleCopyShareUrl = useCallback(async () => {
        if (typeof window === "undefined") {
            return;
        }
        const params = serializeShotDispersionParams(scenario);
        const shareUrl = `${window.location.origin}/lab/shot-dispersion-explorer?${params.toString()}`;
        window.history.replaceState(null, "", `/lab/shot-dispersion-explorer?${params.toString()}`);
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(shareUrl);
        }
    }, [scenario]);

    useEffect(() => {
        if (compact) {
            return;
        }
        setActiveDemoHandlers({
            reset: handleReset,
            exportJson: handleExportJson,
            applyOptimalAim: handleApplyOptimalAim,
        });
        return () => setActiveDemoHandlers(undefined);
    }, [compact, setActiveDemoHandlers, handleReset, handleExportJson, handleApplyOptimalAim]);

    // Virtualized simulated shot log
    const shotScrollRef = useRef<HTMLDivElement | null>(null);
    const samples = output?.samples ?? [];
    const rowVirtualizer = useVirtualizer({
        count: samples.length,
        getScrollElement: () => shotScrollRef.current,
        estimateSize: () => 34,
        overscan: 10,
    });

    // TanStack Table for Club Comparison
    const clubTable = useReactTable({
        data: clubsQuery.data ?? [],
        columns: CLUB_COMPARISON_COLUMNS,
        state: { sorting: clubSorting },
        onSortingChange: setClubSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });

    // Coordinate projection from yards [-44, 44] x [-40, 40] to SVG [0..520] x [0..460]
    const svgWidth = 520;
    const svgHeight = 460;
    const toSvgX = (xYards: number) => ((xYards + 44) / 88) * svgWidth;
    const toSvgY = (yYards: number) => ((40 - yYards) / 80) * svgHeight;
    const scaleX = svgWidth / 88;
    const scaleY = svgHeight / 80;

    return (
        <div data-testid="shot-dispersion-explorer" className="glass-panel overflow-hidden rounded-2xl">
            {/* Top instrument bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-accent">
                        Rust / WASM
                    </span>
                    <span aria-hidden="true" className="h-3 w-px bg-border-strong" />
                    <span
                        data-testid="wasm-runtime-status"
                        className="inline-flex items-center gap-2 font-mono text-xs text-ink-muted"
                    >
                        {evaluationQuery.isFetching || (!evaluationQuery.data && !evaluationQuery.isError) ? (
                            <StudioSpinner size={12} label="Computing Rust WASM dispersion" />
                        ) : null}
                        {evaluationQuery.isError
                            ? "WASM runtime failed to load"
                            : evaluationQuery.data
                              ? `${evaluationQuery.data.runtimeKind} v${evaluationQuery.data.version} · 900-node quadrature`
                              : "Initializing Rust WASM worker…"}
                    </span>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-1.5">
                    {output && Math.abs(output.optimalAimLateralYards - scenario.aimLateralYards) >= 1 ? (
                        <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={handleApplyOptimalAim}
                            data-testid="apply-optimal-aim-btn"
                            className="w-full sm:w-auto"
                        >
                            <Sparkles className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                            Aim Optimal ({output.optimalAimLateralYards > 0 ? "+" : ""}
                            {output.optimalAimLateralYards} yd)
                        </Button>
                    ) : null}

                    {!compact ? (
                        <>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                    void handleCopyShareUrl();
                                }}
                            >
                                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Share URL
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                    void executeCommand("demo.export");
                                }}
                                disabled={!output}
                            >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                Export JSON
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    void executeCommand("demo.reset");
                                }}
                            >
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                Reset
                            </Button>
                        </>
                    ) : (
                        <Button asChild variant="secondary" size="sm">
                            <Link href="/lab/shot-dispersion-explorer">Open Full Lab →</Link>
                        </Button>
                    )}
                </div>
            </div>

            <IndeterminateBar active={evaluationQuery.isFetching || (!output && !evaluationQuery.isError)} />

            {/* Main interactive grid */}
            <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-12">
                {/* Visualization column */}
                <div className="min-w-0 space-y-4 lg:col-span-7">
                    <div className="relative overflow-hidden rounded-[var(--radius-sm)] border border-border bg-[var(--viz-canvas)]">
                        <svg
                            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                            className="block h-auto w-full"
                            role="img"
                            aria-label={
                                output
                                    ? `Shot dispersion field visualization. Green probability ${formatPct(output.probabilities.green)}, water hazard ${formatPct(output.probabilities.water)}, expected strokes ${output.expectedStrokes.toFixed(2)}.`
                                    : "Loading shot dispersion field visualization"
                            }
                        >
                            {/* 10-yard coordinate grid */}
                            <g stroke="var(--viz-grid)" strokeWidth="0.8">
                                {[-30, -20, -10, 0, 10, 20, 30].map((x) => (
                                    <line
                                        key={`vx-${x}`}
                                        x1={toSvgX(x)}
                                        y1={0}
                                        x2={toSvgX(x)}
                                        y2={svgHeight}
                                        strokeDasharray={x === 0 ? "4 3" : undefined}
                                    />
                                ))}
                                {[-30, -20, -10, 0, 10, 20, 30].map((y) => (
                                    <line
                                        key={`hy-${y}`}
                                        x1={0}
                                        y1={toSvgY(y)}
                                        x2={svgWidth}
                                        y2={toSvgY(y)}
                                        strokeDasharray={y === 0 ? "4 3" : undefined}
                                    />
                                ))}
                            </g>

                            {/* Smooth bivariate PDF heatmap cells */}
                            {showHeatmap && output
                                ? (() => {
                                      const { size, minX, maxX, minY, maxY, maxDensity, values } =
                                          output.densityGrid;
                                      const cellW = ((maxX - minX) / (size - 1)) * scaleX;
                                      const cellH = ((maxY - minY) / (size - 1)) * scaleY;
                                      return (
                                          <g aria-hidden="true">
                                              {values.map((val, idx) => {
                                                  const normalized = maxDensity > 0 ? val / maxDensity : 0;
                                                  if (normalized < 0.04) {
                                                      return null;
                                                  }
                                                  const row = Math.floor(idx / size);
                                                  const col = idx % size;
                                                  const xYards = minX + ((maxX - minX) * col) / (size - 1);
                                                  const yYards = minY + ((maxY - minY) * row) / (size - 1);
                                                  return (
                                                      <rect
                                                          key={idx}
                                                          x={toSvgX(xYards) - cellW / 2}
                                                          y={toSvgY(yYards) - cellH / 2}
                                                          width={cellW + 0.6}
                                                          height={cellH + 0.6}
                                                          fill="var(--accent)"
                                                          fillOpacity={normalized * 0.24}
                                                      />
                                                  );
                                              })}
                                          </g>
                                      );
                                  })()
                                : null}

                            {/* Exact polygon zones from studio-geometry */}
                            {output?.zones.map((zone) => {
                                const pts = zone.polygon.vertices
                                    .map((v) => `${toSvgX(v.x).toFixed(1)},${toSvgY(v.y).toFixed(1)}`)
                                    .join(" ");
                                return (
                                    <polygon
                                        key={zone.id}
                                        points={pts}
                                        fill={zoneFill(zone.kind)}
                                        stroke={zoneStroke(zone.kind)}
                                        strokeWidth={zone.kind === "green" ? 1.8 : 1.2}
                                    />
                                );
                            })}

                            {/* Deterministic Monte Carlo simulated shots */}
                            {showSamples && output ? (
                                <g aria-hidden="true">
                                    {output.samples.slice(0, compact ? 160 : 500).map((shot) => (
                                        <circle
                                            key={shot.id}
                                            cx={toSvgX(shot.x)}
                                            cy={toSvgY(shot.y)}
                                            r={2.1}
                                            fill={
                                                shot.zone === "water" || shot.zone === "out_of_bounds"
                                                    ? "var(--viz-water)"
                                                    : shot.zone === "green"
                                                      ? "var(--viz-green)"
                                                      : "var(--ink)"
                                            }
                                            fillOpacity={0.55}
                                        />
                                    ))}
                                </g>
                            ) : null}

                            {/* Analytical covariance confidence ellipses */}
                            {output?.ellipses.map((ellipse) => {
                                const cx = toSvgX(ellipse.centerX);
                                const cy = toSvgY(ellipse.centerY);
                                const rx = ellipse.semiMajor * scaleX;
                                const ry = ellipse.semiMinor * scaleY;
                                const stroke =
                                    ellipse.probability <= 0.55
                                        ? "var(--viz-ellipse-50)"
                                        : ellipse.probability <= 0.75
                                          ? "var(--viz-ellipse-68)"
                                          : "var(--viz-ellipse-90)";
                                return (
                                    <ellipse
                                        key={ellipse.label}
                                        cx={cx}
                                        cy={cy}
                                        rx={rx}
                                        ry={ry}
                                        transform={`rotate(${(-ellipse.rotationDeg).toFixed(2)} ${cx.toFixed(1)} ${cy.toFixed(1)})`}
                                        fill="none"
                                        stroke={stroke}
                                        strokeWidth={ellipse.probability <= 0.55 ? 1.8 : 1.4}
                                        strokeDasharray={ellipse.probability > 0.8 ? "5 4" : undefined}
                                    />
                                );
                            })}

                            {/* Optimal aim indicator */}
                            {output ? (
                                <g>
                                    <line
                                        x1={toSvgX(output.optimalAimLateralYards)}
                                        y1={svgHeight - 16}
                                        x2={toSvgX(output.optimalAimLateralYards)}
                                        y2={toSvgY(0)}
                                        stroke="var(--viz-optimal)"
                                        strokeWidth="1.2"
                                        strokeDasharray="3 3"
                                    />
                                    <circle
                                        cx={toSvgX(output.optimalAimLateralYards)}
                                        cy={toSvgY(0)}
                                        r={4.2}
                                        fill="none"
                                        stroke="var(--viz-optimal)"
                                        strokeWidth="1.8"
                                    />
                                </g>
                            ) : null}

                            {/* Active landing mean crosshair */}
                            {output ? (
                                <g>
                                    <circle
                                        cx={toSvgX(output.meanPoint.x)}
                                        cy={toSvgY(output.meanPoint.y)}
                                        r={4.5}
                                        fill="var(--accent)"
                                        stroke="var(--surface)"
                                        strokeWidth="1.5"
                                    />
                                </g>
                            ) : null}

                            {/* Flagstick / target center (0, 0) */}
                            <g>
                                <circle cx={toSvgX(0)} cy={toSvgY(0)} r={3.5} fill="var(--ink)" />
                                <line
                                    x1={toSvgX(0)}
                                    y1={toSvgY(0)}
                                    x2={toSvgX(0)}
                                    y2={toSvgY(0) - 24}
                                    stroke="var(--ink)"
                                    strokeWidth="1.5"
                                />
                                <polygon
                                    points={`${toSvgX(0)},${toSvgY(0) - 24} ${toSvgX(0) + 13},${toSvgY(0) - 19} ${toSvgX(0)},${toSvgY(0) - 14}`}
                                    fill="var(--copper)"
                                />
                            </g>

                            {/* Scale & lateral yardage ticks */}
                            {[-30, -20, -10, 0, 10, 20, 30].map((x) => (
                                <text
                                    key={`tick-${x}`}
                                    x={toSvgX(x)}
                                    y={svgHeight - 10}
                                    textAnchor="middle"
                                    fill="var(--ink-muted)"
                                    fontSize="9.5"
                                    fontFamily="var(--font-mono)"
                                >
                                    {x === 0 ? "0" : x > 0 ? `+${x}` : String(x)}
                                </text>
                            ))}
                            <text
                                x="10"
                                y="18"
                                fill="var(--ink-muted)"
                                fontSize="9.5"
                                fontFamily="var(--font-mono)"
                            >
                                LONG (+40 yd) · 10 yd grid
                            </text>
                        </svg>
                        {!output && !evaluationQuery.isError ? (
                            <div
                                aria-live="polite"
                                className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--viz-canvas)]/80 backdrop-blur-[2px]"
                            >
                                <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-accent-border bg-accent-soft/60">
                                    <span
                                        aria-hidden="true"
                                        className="studio-radar-sweep absolute inset-0 rounded-full border-t-2 border-accent"
                                    />
                                    <Crosshair className="h-4 w-4 text-accent" aria-hidden="true" />
                                </div>
                                <span className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-secondary">
                                    Booting Rust / WASM Quadrature…
                                </span>
                            </div>
                        ) : null}
                    </div>

                    {/* Visual layer legend & toggles */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                        <div className="flex flex-wrap items-center gap-3 font-mono text-[0.7rem]">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2 w-2 bg-[var(--viz-green)]" />
                                Green
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2 w-2 bg-[var(--viz-water)]" />
                                Water
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2 w-2 bg-[var(--viz-bunker)]" />
                                Bunker
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full border border-[var(--viz-optimal)]" />
                                Optimal Aim
                            </span>
                        </div>

                        <div className="flex items-center gap-3 font-mono text-[0.72rem]">
                            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 sm:min-h-0">
                                <input
                                    type="checkbox"
                                    checked={showHeatmap}
                                    onChange={(e) => setShowHeatmap(e.target.checked)}
                                    className="h-4 w-4 accent-[var(--accent)]"
                                />
                                Density
                            </label>
                            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 sm:min-h-0">
                                <input
                                    type="checkbox"
                                    checked={showSamples}
                                    onChange={(e) => setShowSamples(e.target.checked)}
                                    className="h-4 w-4 accent-[var(--accent)]"
                                />
                                Samples
                            </label>
                        </div>
                    </div>

                    {/* Hairline-divided instrument telemetry readout */}
                    <div
                        aria-live="polite"
                        data-testid="dispersion-metrics"
                        className="grid grid-cols-2 divide-y divide-border border border-border bg-bg/50 sm:grid-cols-4 sm:divide-y-0 sm:divide-x"
                    >
                        <div className="p-3">
                            <div className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-muted">
                                Green Hit
                            </div>
                            <div
                                data-testid="metric-green-prob"
                                className="mt-1 font-mono text-xl font-medium tabular-nums text-accent"
                            >
                                {output ? (
                                    formatPct(output.probabilities.green)
                                ) : (
                                    <SkeletonBlock className="mt-1 h-6 w-16" />
                                )}
                            </div>
                        </div>

                        <div className="p-3">
                            <div className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-muted">
                                Penalty
                            </div>
                            <div
                                data-testid="metric-penalty-prob"
                                className="mt-1 font-mono text-xl font-medium tabular-nums text-copper"
                            >
                                {output ? (
                                    formatPct(output.probabilities.penaltyTotal)
                                ) : (
                                    <SkeletonBlock className="mt-1 h-6 w-14" />
                                )}
                            </div>
                        </div>

                        <div className="p-3">
                            <div className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-muted">
                                Exp. Strokes
                            </div>
                            <div
                                data-testid="metric-expected-strokes"
                                className="mt-1 font-mono text-xl font-medium tabular-nums text-ink"
                            >
                                {output ? (
                                    output.expectedStrokes.toFixed(3)
                                ) : (
                                    <SkeletonBlock className="mt-1 h-6 w-16" />
                                )}
                            </div>
                        </div>

                        <div className="p-3">
                            <div className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-muted">
                                Optimal Aim
                            </div>
                            <div
                                data-testid="metric-optimal-aim"
                                className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink"
                            >
                                {output ? (
                                    output.optimalAimLateralYards === 0 ? (
                                        "Pin"
                                    ) : output.optimalAimLateralYards < 0 ? (
                                        `${Math.abs(output.optimalAimLateralYards)} yd L`
                                    ) : (
                                        `${output.optimalAimLateralYards} yd R`
                                    )
                                ) : (
                                    <SkeletonBlock className="mt-1 h-6 w-20" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Controls column (TanStack Form managed) */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        void form.handleSubmit();
                    }}
                    className="min-w-0 space-y-4 lg:col-span-5"
                >
                    <div>
                        <label htmlFor="lab-preset-select" className="section-kicker block mb-1.5">
                            Hole &amp; Hazard Layout
                        </label>
                        <div className="grid grid-cols-2 gap-2 sm:gap-1.5" id="lab-preset-select">
                            {PRESET_OPTIONS.map((preset) => (
                                <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() => updateField("preset", preset.id)}
                                    aria-pressed={scenario.preset === preset.id}
                                    className={`min-h-[52px] rounded-[var(--radius-sm)] border px-3 py-2.5 text-left text-sm leading-snug transition-colors cursor-pointer sm:min-h-0 sm:px-2.5 sm:py-2 sm:text-xs ${
                                        scenario.preset === preset.id
                                            ? "border-accent bg-accent-soft font-medium text-ink"
                                            : "border-border bg-bg/50 text-ink-secondary hover:border-border-strong"
                                    }`}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-3 rounded-[var(--radius-sm)] border border-border bg-bg/45 p-3.5">
                        <SliderControl
                            id="aim-lateral"
                            label="Lateral Aim Offset"
                            value={scenario.aimLateralYards}
                            min={-24}
                            max={24}
                            step={1}
                            display={
                                scenario.aimLateralYards === 0
                                    ? "0 yd (Pin)"
                                    : scenario.aimLateralYards < 0
                                      ? `${Math.abs(scenario.aimLateralYards)} yd Left`
                                      : `${scenario.aimLateralYards} yd Right`
                            }
                            onChange={(v) => updateField("aimLateralYards", v)}
                        />

                        <SliderControl
                            id="expected-carry"
                            label="Expected Carry"
                            value={scenario.expectedCarryYards}
                            min={120}
                            max={200}
                            step={1}
                            display={`${scenario.expectedCarryYards} yd (Target ${scenario.targetDistanceYards})`}
                            onChange={(v) => updateField("expectedCarryYards", v)}
                        />

                        <SliderControl
                            id="longitudinal-sd"
                            label="Longitudinal Spread (σ long)"
                            value={scenario.longitudinalSdYards}
                            min={3}
                            max={20}
                            step={0.5}
                            display={`±${scenario.longitudinalSdYards.toFixed(1)} yd`}
                            onChange={(v) => updateField("longitudinalSdYards", v)}
                        />

                        <SliderControl
                            id="lateral-sd"
                            label="Lateral Spread (σ lat)"
                            value={scenario.lateralSdYards}
                            min={3}
                            max={22}
                            step={0.5}
                            display={`±${scenario.lateralSdYards.toFixed(1)} yd`}
                            onChange={(v) => updateField("lateralSdYards", v)}
                        />

                        <SliderControl
                            id="correlation"
                            label="Directional Correlation (ρ)"
                            value={scenario.correlation}
                            min={-0.75}
                            max={0.75}
                            step={0.05}
                            display={scenario.correlation.toFixed(2)}
                            onChange={(v) => updateField("correlation", v)}
                        />

                        {!compact ? (
                            <>
                                <SliderControl
                                    id="aim-angle"
                                    label="Aim Rotation Angle"
                                    value={scenario.aimAngleDeg}
                                    min={-10}
                                    max={10}
                                    step={0.5}
                                    display={`${scenario.aimAngleDeg > 0 ? "+" : ""}${scenario.aimAngleDeg.toFixed(1)}°`}
                                    onChange={(v) => updateField("aimAngleDeg", v)}
                                />

                                <div className="grid grid-cols-2 gap-3 pt-1">
                                    <SliderControl
                                        id="green-width"
                                        label="Green Width"
                                        value={scenario.greenWidthYards}
                                        min={16}
                                        max={40}
                                        step={1}
                                        display={`${scenario.greenWidthYards} yd`}
                                        onChange={(v) => updateField("greenWidthYards", v)}
                                    />
                                    <SliderControl
                                        id="sample-count"
                                        label="Simulated Shots"
                                        value={scenario.sampleCount}
                                        min={100}
                                        max={1000}
                                        step={50}
                                        display={`${scenario.sampleCount}`}
                                        onChange={(v) => updateField("sampleCount", v)}
                                    />
                                </div>
                            </>
                        ) : null}
                    </div>

                    {/* Accessible textual explanation of outcome */}
                    {output ? (
                        <div className="rounded-[var(--radius-sm)] border border-border bg-bg/45 p-3.5 text-xs leading-relaxed text-ink-secondary space-y-1.5">
                            <div className="flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-wider text-ink-muted">
                                <Crosshair className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                Tactical Reading
                            </div>
                            <p>
                                Aiming{" "}
                                <strong className="text-ink">
                                    {scenario.aimLateralYards === 0
                                        ? "directly at the pin"
                                        : `${Math.abs(scenario.aimLateralYards)} yd ${scenario.aimLateralYards < 0 ? "left" : "right"}`}
                                </strong>{" "}
                                yields{" "}
                                <strong className="text-ink">{formatPct(output.probabilities.green)}</strong>{" "}
                                green,{" "}
                                <strong className="text-ink">{formatPct(output.probabilities.bunker)}</strong>{" "}
                                bunker,{" "}
                                <strong className="text-ink">{formatPct(output.probabilities.water)}</strong>{" "}
                                water, and{" "}
                                <strong className="text-ink">{output.expectedStrokes.toFixed(3)}</strong>{" "}
                                expected strokes.
                            </p>
                            {output.strokesSavedByOptimalAim > 0.015 ? (
                                <p className="text-copper">
                                    Shifting aim to{" "}
                                    <strong>
                                        {output.optimalAimLateralYards === 0
                                            ? "center"
                                            : `${Math.abs(output.optimalAimLateralYards)} yd ${output.optimalAimLateralYards < 0 ? "left" : "right"}`}
                                    </strong>{" "}
                                    saves an estimated{" "}
                                    <strong>{output.strokesSavedByOptimalAim.toFixed(3)}</strong> strokes on
                                    this shot.
                                </p>
                            ) : (
                                <p className="text-accent">
                                    Current aim is within 0.015 strokes of the mathematical optimum for this
                                    layout.
                                </p>
                            )}
                        </div>
                    ) : null}
                </form>
            </div>

            {/* Deep analytical tabs in full Lab mode */}
            {!compact && output ? (
                <div className="border-t border-border px-4 py-4 sm:px-5">
                    <Tabs.Root defaultValue="sweep">
                        <Tabs.List className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-border pb-3">
                            <Tabs.Trigger
                                value="sweep"
                                className="inline-flex min-h-[40px] shrink-0 items-center rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium text-ink-secondary data-[state=active]:bg-accent-soft data-[state=active]:text-accent cursor-pointer sm:min-h-0"
                            >
                                Aim Curve
                            </Tabs.Trigger>
                            <Tabs.Trigger
                                value="clubs"
                                className="inline-flex min-h-[40px] shrink-0 items-center rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium text-ink-secondary data-[state=active]:bg-accent-soft data-[state=active]:text-accent cursor-pointer sm:min-h-0"
                            >
                                Club Table
                            </Tabs.Trigger>
                            <Tabs.Trigger
                                value="samples"
                                className="inline-flex min-h-[40px] shrink-0 items-center rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium text-ink-secondary data-[state=active]:bg-accent-soft data-[state=active]:text-accent cursor-pointer sm:min-h-0"
                            >
                                Shot Log ({samples.length})
                            </Tabs.Trigger>
                        </Tabs.List>

                        <Tabs.Content value="sweep" className="studio-tab-panel pt-4">
                            <AimSweepChart
                                points={output.aimSweep}
                                activeAim={scenario.aimLateralYards}
                                optimalAim={output.optimalAimLateralYards}
                                onSelectAim={(aim) => updateField("aimLateralYards", aim)}
                            />
                        </Tabs.Content>

                        <Tabs.Content value="clubs" className="studio-tab-panel pt-4">
                            {/* Mobile-first stacked club comparison cards */}
                            <div className="divide-y divide-border rounded-[var(--radius-sm)] border border-border bg-surface sm:hidden">
                                {clubTable.getRowModel().rows.map((row) => {
                                    const c = row.original;
                                    const optAim =
                                        c.optimalAimLateralYards === 0
                                            ? "Pin"
                                            : c.optimalAimLateralYards < 0
                                              ? `${Math.abs(c.optimalAimLateralYards)} yd L`
                                              : `${c.optimalAimLateralYards} yd R`;
                                    return (
                                        <div key={c.id} className="space-y-2 px-3.5 py-3">
                                            <div className="flex items-baseline justify-between gap-2">
                                                <span className="text-sm font-medium text-ink">
                                                    {c.name}{" "}
                                                    <span className="font-mono text-xs text-ink-muted">
                                                        ({c.carryYards} yd)
                                                    </span>
                                                </span>
                                                <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                                                    {c.expectedStrokes.toFixed(3)} str
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-3 gap-2 font-mono text-[0.7rem] tabular-nums">
                                                <div>
                                                    <span className="block text-ink-muted">Green</span>
                                                    <span className="text-accent">
                                                        {formatPct(c.greenProbability)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="block text-ink-muted">Penalty</span>
                                                    <span className="text-copper">
                                                        {formatPct(c.penaltyProbability)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="block text-ink-muted">Opt. Aim</span>
                                                    <span className="text-ink-secondary">{optAim}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Desktop sortable TanStack Table */}
                            <div className="hidden overflow-x-auto rounded-[var(--radius-sm)] border border-border sm:block">
                                <table className="w-full border-collapse text-left text-xs">
                                    <thead className="border-b border-border bg-bg/70 font-mono text-[0.68rem] uppercase text-ink-muted">
                                        {clubTable.getHeaderGroups().map((headerGroup) => (
                                            <tr key={headerGroup.id}>
                                                {headerGroup.headers.map((header) => (
                                                    <th key={header.id} className="px-3 py-2.5 font-medium">
                                                        <button
                                                            type="button"
                                                            onClick={header.column.getToggleSortingHandler()}
                                                            className="inline-flex items-center gap-1 hover:text-ink cursor-pointer"
                                                        >
                                                            {flexRender(
                                                                header.column.columnDef.header,
                                                                header.getContext(),
                                                            )}
                                                            <ArrowUpDown className="h-3 w-3" />
                                                        </button>
                                                    </th>
                                                ))}
                                            </tr>
                                        ))}
                                    </thead>
                                    <tbody className="divide-y divide-border bg-surface">
                                        {clubTable.getRowModel().rows.map((row) => (
                                            <tr key={row.id} className="hover:bg-surface-subtle/50">
                                                {row.getVisibleCells().map((cell) => (
                                                    <td key={cell.id} className="px-3 py-2.5">
                                                        {flexRender(
                                                            cell.column.columnDef.cell,
                                                            cell.getContext(),
                                                        )}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Tabs.Content>

                        <Tabs.Content value="samples" className="studio-tab-panel pt-4">
                            <p className="mb-2 text-xs text-ink-muted">
                                Deterministic SplitMix64 + Box-Muller sample table (seed{" "}
                                <code className="font-mono">{scenario.seed}</code>), virtualized with TanStack
                                Virtual.
                            </p>
                            <div className="rounded-[var(--radius-sm)] border border-border">
                                <div className="grid grid-cols-5 border-b border-border bg-bg/70 px-2.5 py-2 font-mono text-[0.65rem] uppercase text-ink-muted sm:px-3 sm:text-[0.68rem]">
                                    <span>#</span>
                                    <span>Lat</span>
                                    <span>Long</span>
                                    <span>Pin</span>
                                    <span>Zone</span>
                                </div>
                                <div ref={shotScrollRef} className="h-60 overflow-y-auto bg-surface">
                                    <div
                                        style={{
                                            height: `${rowVirtualizer.getTotalSize()}px`,
                                            position: "relative",
                                        }}
                                    >
                                        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                                            const shot = samples[virtualRow.index];
                                            if (!shot) {
                                                return null;
                                            }
                                            return (
                                                <div
                                                    key={shot.id}
                                                    style={{
                                                        position: "absolute",
                                                        top: 0,
                                                        left: 0,
                                                        width: "100%",
                                                        height: `${virtualRow.size}px`,
                                                        transform: `translateY(${virtualRow.start}px)`,
                                                    }}
                                                    className="grid grid-cols-5 items-center border-b border-border/60 px-2.5 font-mono text-[0.72rem] tabular-nums text-ink-secondary sm:px-3 sm:text-xs"
                                                >
                                                    <span className="text-ink-muted">#{shot.id}</span>
                                                    <span>
                                                        {shot.x >= 0 ? "+" : ""}
                                                        {shot.x.toFixed(1)}
                                                    </span>
                                                    <span>
                                                        {shot.y >= 0 ? "+" : ""}
                                                        {shot.y.toFixed(1)}
                                                    </span>
                                                    <span>{shot.distanceToPinYards.toFixed(1)} yd</span>
                                                    <span className="text-ink">{zoneLabel(shot.zone)}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </Tabs.Content>
                    </Tabs.Root>

                    <p className="mt-4 border-t border-border pt-3 text-xs text-ink-muted">
                        <strong className="text-ink-secondary">Model scope:</strong> {output.modelDisclaimer}
                    </p>
                </div>
            ) : null}
        </div>
    );
}

function SliderControl({
    id,
    label,
    value,
    min,
    max,
    step,
    display,
    onChange,
}: {
    id: string;
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    display: string;
    onChange: (next: number) => void;
}) {
    return (
        <div className="space-y-1.5 sm:space-y-1">
            <div className="flex items-center justify-between gap-2 text-sm sm:text-xs">
                <label htmlFor={id} className="font-medium text-ink">
                    {label}
                </label>
                <span className="font-mono text-sm tabular-nums text-ink-secondary sm:text-[0.72rem]">
                    {display}
                </span>
            </div>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="h-12 w-full cursor-pointer accent-[var(--accent)] sm:h-6"
            />
        </div>
    );
}

function AimSweepChart({
    points,
    activeAim,
    optimalAim,
    onSelectAim,
}: {
    points: ShotDispersionOutput["aimSweep"];
    activeAim: number;
    optimalAim: number;
    onSelectAim: (aim: number) => void;
}) {
    if (points.length === 0) {
        return null;
    }

    const width = 620;
    const height = 190;
    const padX = 46;
    const padY = 22;

    const minStrokes = Math.min(...points.map((p) => p.expectedStrokes)) - 0.05;
    const maxStrokes = Math.max(...points.map((p) => p.expectedStrokes)) + 0.05;
    const span = Math.max(0.1, maxStrokes - minStrokes);

    const xFor = (aim: number) => padX + ((aim + 24) / 48) * (width - padX * 2);
    const yFor = (strokes: number) => padY + (1 - (strokes - minStrokes) / span) * (height - padY * 2);

    const pathD = points
        .map(
            (pt, idx) =>
                `${idx === 0 ? "M" : "L"} ${xFor(pt.aimLateralYards).toFixed(1)} ${yFor(pt.expectedStrokes).toFixed(1)}`,
        )
        .join(" ");

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                <span>
                    Expected strokes across lateral aim offsets (−24 yd left to +24 yd right). Click any node
                    to test that target line.
                </span>
                <span className="font-mono">Lower is better</span>
            </div>
            <div className="overflow-hidden rounded-[var(--radius-sm)] border border-border bg-[var(--viz-canvas)] p-2">
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="block h-auto w-full"
                    role="img"
                    aria-label="Aim optimization curve showing expected strokes as lateral aim varies from 24 yards left to 24 yards right"
                >
                    <line
                        x1={xFor(0)}
                        y1={padY}
                        x2={xFor(0)}
                        y2={height - padY}
                        stroke="var(--viz-grid)"
                        strokeDasharray="3 3"
                    />
                    <path d={pathD} fill="none" stroke="var(--accent)" strokeWidth="2" />

                    {points.map((pt) => {
                        const isOptimal = Math.abs(pt.aimLateralYards - optimalAim) < 0.5;
                        const isActive = Math.abs(pt.aimLateralYards - activeAim) < 1;
                        return (
                            <g
                                key={pt.aimLateralYards}
                                onClick={() => onSelectAim(pt.aimLateralYards)}
                                className="cursor-pointer"
                            >
                                <circle
                                    cx={xFor(pt.aimLateralYards)}
                                    cy={yFor(pt.expectedStrokes)}
                                    r={14}
                                    fill="transparent"
                                />
                                <circle
                                    cx={xFor(pt.aimLateralYards)}
                                    cy={yFor(pt.expectedStrokes)}
                                    r={isOptimal || isActive ? 5.5 : 3.5}
                                    fill={
                                        isOptimal
                                            ? "var(--copper)"
                                            : isActive
                                              ? "var(--ink)"
                                              : "var(--accent)"
                                    }
                                />
                            </g>
                        );
                    })}

                    <text
                        x={padX}
                        y={height - 5}
                        fill="var(--ink-muted)"
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                    >
                        −24 yd (Left)
                    </text>
                    <text
                        x={xFor(0) - 10}
                        y={height - 5}
                        fill="var(--ink-muted)"
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                    >
                        Pin
                    </text>
                    <text
                        x={width - padX - 70}
                        y={height - 5}
                        fill="var(--ink-muted)"
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                    >
                        +24 yd (Right)
                    </text>
                </svg>
            </div>
        </div>
    );
}
