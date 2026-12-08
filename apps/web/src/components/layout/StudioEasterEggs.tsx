"use client";

import { STUDIO_WASM_BUILD_ID } from "@studio/wasm";
import { StudioMark } from "@studio/ui";
import { Volume2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Kbd } from "@/components/ui/primitives";
import { isDetentAudioEnabled, playDetentClick, toggleDetentAudio } from "@/lib/detent-audio";

/**
 * Refined, zero-clutter Easter eggs controller for M.F. Miller Supply Co.
 * Renders nothing until triggered by:
 * - DevTools Console signature (printed once on load)
 * - `studio:toggle-blueprint` (⌘K → "blueprint")
 * - `studio:inspection-ticket` (⌘K → "ticket" / "inspect" OR 5x-click / Option+Click on header M mark)
 * - `studio:baseline-check` (⌘K → "baseline")
 * - `studio:toggle-audio` (⌘K → "audio")
 */
export function StudioEasterEggs() {
    const [blueprint, setBlueprint] = useState(false);
    const [ticketOpen, setTicketOpen] = useState(false);
    const [baselineActive, setBaselineActive] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const noticeTimerRef = useRef<number | null>(null);
    const baselineTimerRef = useRef<number | null>(null);
    const consolePrintedRef = useRef(false);

    const flashNotice = useCallback((message: string) => {
        setNotice(message);
        if (noticeTimerRef.current !== null) {
            window.clearTimeout(noticeTimerRef.current);
        }
        noticeTimerRef.current = window.setTimeout(() => {
            setNotice(null);
        }, 3600);
    }, []);

    // Styled DevTools console signature (once per page load, skipped in automated browsers)
    useEffect(() => {
        if (consolePrintedRef.current || navigator.webdriver === true) {
            return;
        }
        consolePrintedRef.current = true;
        console.log(
            "%c M %c M.F. Miller Supply Co. %c Packed in Pennsylvania's Lehigh Valley",
            "background:#1b4330;color:#ede9df;font-weight:700;padding:3px 6px;border-radius:3px;border:1px solid #74a988;",
            "color:#ede9df;font-weight:700;padding:3px 6px;",
            "color:#cf9754;padding:3px 0;",
        );
        console.log(
            `%cWASM build: ${STUDIO_WASM_BUILD_ID} · 0 trackers · 0 cookies · https://github.com/mfmiller-supply-co/mf-miller-supply-co\nHint: try typing "blueprint", "ticket", "baseline", or "audio" in ⌘K — or click the hardware switches on the product shelf.`,
            "color:#8d9189;font-family:ui-monospace,monospace;font-size:11px;line-height:1.5;",
        );
    }, []);

    // Sync blueprint & baseline HTML data attributes
    useEffect(() => {
        const root = document.documentElement;
        if (blueprint) {
            root.dataset.blueprint = "on";
        } else {
            delete root.dataset.blueprint;
        }
    }, [blueprint]);

    useEffect(() => {
        const root = document.documentElement;
        if (baselineActive) {
            root.dataset.baseline = "on";
        } else {
            delete root.dataset.baseline;
        }
    }, [baselineActive]);

    // Event bus listeners for hidden commands and logo 5-click
    useEffect(() => {
        const onBlueprint = () => {
            playDetentClick("switch");
            setBlueprint((prev) => {
                const next = !prev;
                flashNotice(next ? "Blueprint schematic mode enabled." : "Blueprint schematic mode off.");
                return next;
            });
        };

        const onTicket = () => {
            playDetentClick("stamp");
            setTicketOpen(true);
        };

        const onBaseline = () => {
            playDetentClick("dial");
            setBaselineActive(true);
            flashNotice("Lehigh Valley baseline check: passed. Zero trackers within cells.");
            if (baselineTimerRef.current !== null) {
                window.clearTimeout(baselineTimerRef.current);
            }
            baselineTimerRef.current = window.setTimeout(() => {
                setBaselineActive(false);
            }, 4200);
        };

        const onAudio = () => {
            const enabled = toggleDetentAudio();
            flashNotice(
                enabled
                    ? "Tactile detent audio enabled — try clicking the shelf artifacts."
                    : "Tactile detent audio muted.",
            );
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                if (ticketOpen) {
                    setTicketOpen(false);
                } else if (blueprint) {
                    setBlueprint(false);
                }
            }
        };

        window.addEventListener("studio:toggle-blueprint", onBlueprint);
        window.addEventListener("studio:inspection-ticket", onTicket);
        window.addEventListener("studio:baseline-check", onBaseline);
        window.addEventListener("studio:toggle-audio", onAudio);
        window.addEventListener("keydown", onKeyDown);

        return () => {
            window.removeEventListener("studio:toggle-blueprint", onBlueprint);
            window.removeEventListener("studio:inspection-ticket", onTicket);
            window.removeEventListener("studio:baseline-check", onBaseline);
            window.removeEventListener("studio:toggle-audio", onAudio);
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [blueprint, flashNotice, ticketOpen]);

    useEffect(() => {
        return () => {
            if (noticeTimerRef.current !== null) {
                window.clearTimeout(noticeTimerRef.current);
            }
            if (baselineTimerRef.current !== null) {
                window.clearTimeout(baselineTimerRef.current);
            }
        };
    }, []);

    return (
        <>
            {/* Subtle warm amber atmospheric wash during baseline check */}
            {baselineActive ? (
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-[45] transition-opacity duration-700"
                    style={{
                        background:
                            "radial-gradient(ellipse 75% 55% at 50% 30%, rgba(207, 151, 84, 0.16), transparent 72%)",
                    }}
                />
            ) : null}

            {/* Blueprint mode exit badge */}
            {blueprint ? (
                <div className="fixed bottom-20 left-4 z-50 md:bottom-5">
                    <button
                        type="button"
                        onClick={() => setBlueprint(false)}
                        className="glass-bar inline-flex items-center gap-2 rounded-full border border-accent-border px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-accent shadow-lg cursor-pointer hover:text-ink"
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                        <span>Blueprint Mode</span>
                        <span className="text-ink-muted">· Esc</span>
                    </button>
                </div>
            ) : null}

            {/* Quiet corner toast notice for Easter egg actions */}
            {notice ? (
                <div
                    role="status"
                    aria-live="polite"
                    className="studio-toast glass-bar fixed right-4 bottom-20 z-[70] flex max-w-sm items-center gap-2.5 rounded-xl border border-border-strong px-3.5 py-2.5 font-mono text-xs text-ink shadow-xl md:bottom-5"
                >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-copper" aria-hidden="true" />
                    <span>{notice}</span>
                </div>
            ) : null}

            {/* Filson-inspired Archival "Inspected By" Quality Control Pocket Slip */}
            {ticketOpen ? (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="M.F. Miller Supply Co. Quality Inspection Slip"
                    data-testid="inspection-ticket-modal"
                    onClick={() => setTicketOpen(false)}
                    className="studio-overlay fixed inset-0 z-[75] flex items-center justify-center bg-black/65 p-4 backdrop-blur-[4px]"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="studio-panel-enter relative w-full max-w-[360px] overflow-hidden rounded-xl border border-[#cfc6b4] bg-[#f3eee2] p-6 text-[#181b16] shadow-[0_28px_64px_rgba(0,0,0,0.6)]"
                    >
                        {/* Top ticket tear-perforation hairline */}
                        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[#1b4330]" />

                        <button
                            type="button"
                            onClick={() => setTicketOpen(false)}
                            aria-label="Close inspection slip"
                            className="absolute right-3.5 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#5c6158] transition-colors hover:bg-black/8 hover:text-[#181b16] cursor-pointer"
                        >
                            <X className="h-4 w-4" />
                        </button>

                        <div className="flex items-center gap-2.5 pt-1">
                            <StudioMark size={24} className="text-[#1b4330]" />
                            <div>
                                <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-[#7c5128]">
                                    Quality Inspection Slip
                                </p>
                                <p className="font-editorial text-base font-semibold tracking-[-0.02em] text-[#181b16]">
                                    M.F. Miller Supply Co.
                                </p>
                            </div>
                        </div>

                        <div className="my-4 border-t border-dashed border-[#bfb5a0]" />

                        <dl className="space-y-2 font-mono text-[0.72rem]">
                            <div className="flex items-baseline justify-between gap-4">
                                <dt className="uppercase tracking-[0.1em] text-[#6d7167]">Lot / Origin</dt>
                                <dd className="font-semibold text-[#181b16]">2026-LV · Lehigh Valley, PA</dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-4">
                                <dt className="uppercase tracking-[0.1em] text-[#6d7167]">Inspected By</dt>
                                <dd className="font-semibold text-[#181b16]">Matt Miller (#01)</dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-4">
                                <dt className="uppercase tracking-[0.1em] text-[#6d7167]">WASM Build</dt>
                                <dd className="font-semibold text-[#1b4330]">{STUDIO_WASM_BUILD_ID}</dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-4">
                                <dt className="uppercase tracking-[0.1em] text-[#6d7167]">Telemetry</dt>
                                <dd className="font-semibold text-[#181b16]">0 Trackers · 0 Cookies</dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-4">
                                <dt className="uppercase tracking-[0.1em] text-[#6d7167]">Tactile Audio</dt>
                                <dd className="font-semibold text-[#181b16]">
                                    {isDetentAudioEnabled() ? (
                                        "On"
                                    ) : (
                                        <span className="inline-flex items-center gap-1">
                                            <span>Muted</span>
                                            <span className="hidden items-center gap-1 md:inline-flex">
                                                <span>(</span>
                                                <Kbd size="sm">⌘K</Kbd>
                                                <span>→ audio)</span>
                                            </span>
                                        </span>
                                    )}
                                </dd>
                            </div>
                        </dl>

                        <div className="mt-5 flex items-end justify-between border-t border-dashed border-[#bfb5a0] pt-4">
                            <p className="max-w-[180px] font-mono text-[0.62rem] leading-relaxed text-[#64695f]">
                                Packed without cloud rent, dark patterns, or outside capital.
                            </p>

                            {/* Angled rubber quality-control stamp */}
                            <div
                                aria-hidden="true"
                                className="-rotate-6 rounded border-2 border-[#9e3333]/75 px-2.5 py-1 text-center font-mono text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#9e3333]/85"
                            >
                                PASS · OK
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#ddd5c5] pt-3">
                            <button
                                type="button"
                                onClick={() => {
                                    const enabled = toggleDetentAudio();
                                    flashNotice(
                                        enabled
                                            ? "Tactile detent audio enabled."
                                            : "Tactile detent audio muted.",
                                    );
                                }}
                                className="inline-flex items-center gap-1.5 font-mono text-[0.66rem] uppercase tracking-[0.1em] text-[#1b4330] hover:underline cursor-pointer"
                            >
                                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Toggle Detent Audio
                            </button>
                            <span className="font-mono text-[0.62rem] text-[#787c73]">ESC TO CLOSE</span>
                        </div>
                    </div>
                </div>
            ) : null}
        </>
    );
}
