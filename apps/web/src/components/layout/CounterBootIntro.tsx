"use client";

import { StudioMark } from "@studio/ui";
import { useCallback, useEffect, useRef, useState } from "react";

const SESSION_KEY = "mfm.counter.booted.v1";

/**
 * Blade Runner-inspired hardware counter shutter & terminal wake sequence.
 * Plays automatically once per browser session on fresh visits (skipped for reduced-motion
 * preferences and automated webdriver tests so SSR and E2E remain instant), and can be
 * replayed anytime via the `studio:replay-boot` window event.
 */
export function CounterBootIntro() {
    const [phase, setPhase] = useState<"idle" | "booting" | "opening">("idle");
    const timersRef = useRef<number[]>([]);

    const clearTimers = useCallback(() => {
        for (const id of timersRef.current) {
            window.clearTimeout(id);
        }
        timersRef.current = [];
    }, []);

    const triggerBoot = useCallback(() => {
        clearTimers();
        setPhase("booting");

        const openTimer = window.setTimeout(() => {
            setPhase("opening");
        }, 780);

        const doneTimer = window.setTimeout(() => {
            setPhase("idle");
        }, 1220);

        timersRef.current = [openTimer, doneTimer];
    }, [clearTimers]);

    const dismissNow = useCallback(() => {
        clearTimers();
        setPhase("opening");
        const doneTimer = window.setTimeout(() => {
            setPhase("idle");
        }, 280);
        timersRef.current = [doneTimer];
    }, [clearTimers]);

    useEffect(() => {
        const reduced =
            window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
            document.documentElement.dataset.reducedMotion === "reduce";
        const isAutomated = navigator.webdriver === true;

        if (!reduced && !isAutomated) {
            try {
                if (!window.sessionStorage.getItem(SESSION_KEY)) {
                    window.sessionStorage.setItem(SESSION_KEY, "1");
                    const raf = window.requestAnimationFrame(() => {
                        triggerBoot();
                    });
                    return () => {
                        window.cancelAnimationFrame(raf);
                        clearTimers();
                    };
                }
            } catch {
                // Ignore restricted storage contexts
            }
        }
        return () => clearTimers();
    }, [triggerBoot, clearTimers]);

    useEffect(() => {
        const handleReplay = () => triggerBoot();
        window.addEventListener("studio:replay-boot", handleReplay);
        return () => {
            window.removeEventListener("studio:replay-boot", handleReplay);
        };
    }, [triggerBoot]);

    if (phase === "idle") {
        return null;
    }

    const opening = phase === "opening";

    return (
        <div
            role="presentation"
            data-testid="counter-boot-intro"
            onClick={dismissNow}
            className={`fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-[#060807] transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                opening ? "pointer-events-none -translate-y-full opacity-0" : "translate-y-0 opacity-100"
            }`}
        >
            {/* Subtle CRT scanlines + warm sodium-amber & field-pine back-alley spill */}
            <div
                aria-hidden="true"
                className="counter-scanlines pointer-events-none absolute inset-0"
                style={{
                    backgroundImage:
                        "radial-gradient(ellipse 60% 45% at 25% 20%, rgba(27, 67, 48, 0.34), transparent 65%), radial-gradient(ellipse 50% 40% at 80% 78%, rgba(207, 151, 84, 0.16), transparent 65%), repeating-linear-gradient(180deg, transparent 0px, transparent 2px, rgba(237, 233, 223, 0.024) 2px, rgba(237, 233, 223, 0.024) 3px)",
                }}
            />

            <div className="counter-brackets relative mx-4 w-full max-w-md border border-[rgba(237,233,223,0.12)] bg-[#0c0f0d]/95 p-6 shadow-[0_28px_80px_rgba(0,0,0,0.85)] sm:p-7">
                <div className="flex items-center justify-between border-b border-[rgba(237,233,223,0.1)] pb-4">
                    <div className="flex items-center gap-3">
                        <StudioMark size={24} className="text-[#74a988]" />
                        <div>
                            <div className="font-editorial text-sm font-semibold tracking-[-0.02em] text-[#ede9df]">
                                M.F. Miller Supply Co.
                            </div>
                            <div className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-[#cf9754]">
                                SECTOR PA-LV // COUNTER BOOT
                            </div>
                        </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[0.65rem] text-[#74a988]">
                        <span className="alley-led-pine h-1.5 w-1.5 rounded-full bg-[#74a988]" />
                        ONLINE
                    </span>
                </div>

                <div className="mt-4 space-y-1.5 font-mono text-[0.72rem] leading-relaxed text-[#9fa39b]">
                    <p className="counter-boot-line" style={{ ["--boot-delay" as string]: "40ms" }}>
                        <span className="text-[#cf9754]">&gt;</span> MOUNTING LOCAL CATALOG · MFM-001 ·
                        MFM-002 · MFM-003
                    </p>
                    <p className="counter-boot-line" style={{ ["--boot-delay" as string]: "220ms" }}>
                        <span className="text-[#cf9754]">&gt;</span> VERIFYING ZERO TRACKERS · ZERO COOKIES
                    </p>
                    <p
                        className="counter-boot-line text-[#ede9df]"
                        style={{ ["--boot-delay" as string]: "420ms" }}
                    >
                        <span className="text-[#74a988]">&gt;</span> COUNTER OPEN — 40.6084° N, 75.4902° W
                    </p>
                </div>

                {/* Hairline brass-to-pine wake progress bar */}
                <div className="mt-5 h-[2px] w-full overflow-hidden bg-[rgba(237,233,223,0.1)]">
                    <div className="counter-boot-bar h-full w-full bg-gradient-to-r from-[#1b4330] via-[#74a988] to-[#cf9754]" />
                </div>

                <div className="mt-3 flex items-center justify-between font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#6e736b]">
                    <span>LOCAL-FIRST HARDWARE &amp; SOFTWARE</span>
                    <span>TAP TO SKIP</span>
                </div>
            </div>
        </div>
    );
}
