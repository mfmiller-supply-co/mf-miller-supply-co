"use client";

import { StudioMark } from "@studio/ui";
import { useCallback, useEffect, useRef, useState } from "react";

const SESSION_KEY = "mfm.studio.entrance.v1";

/**
 * Refined, ultra-quiet architectural entrance reveal inspired by luxury industrial hardware.
 * Plays once per browser session on fresh visits (automatically skipped for reduced-motion
 * preferences and automated tests), and can be replayed via `studio:replay-intro`.
 */
export function StudioEntrance() {
    const [phase, setPhase] = useState<"idle" | "showing" | "exiting">("idle");
    const timersRef = useRef<number[]>([]);

    const clearTimers = useCallback(() => {
        for (const id of timersRef.current) {
            window.clearTimeout(id);
        }
        timersRef.current = [];
    }, []);

    const trigger = useCallback(() => {
        clearTimers();
        setPhase("showing");

        const exitTimer = window.setTimeout(() => {
            setPhase("exiting");
        }, 620);

        const doneTimer = window.setTimeout(() => {
            setPhase("idle");
        }, 1020);

        timersRef.current = [exitTimer, doneTimer];
    }, [clearTimers]);

    const dismiss = useCallback(() => {
        clearTimers();
        setPhase("exiting");
        const doneTimer = window.setTimeout(() => {
            setPhase("idle");
        }, 260);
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
                        trigger();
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
    }, [trigger, clearTimers]);

    useEffect(() => {
        const handleReplay = () => trigger();
        window.addEventListener("studio:replay-intro", handleReplay);
        return () => {
            window.removeEventListener("studio:replay-intro", handleReplay);
        };
    }, [trigger]);

    if (phase === "idle") {
        return null;
    }

    const exiting = phase === "exiting";

    return (
        <div
            role="presentation"
            data-testid="studio-entrance-overlay"
            onClick={dismiss}
            className={`fixed inset-0 z-[80] flex items-center justify-center bg-[#070908] transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                exiting ? "pointer-events-none opacity-0 scale-[1.015]" : "opacity-100 scale-100"
            }`}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    backgroundImage:
                        "radial-gradient(ellipse 52% 38% at 50% 48%, rgba(27, 67, 48, 0.24), transparent 70%)",
                }}
            />

            <div className="relative flex w-full max-w-xs flex-col items-center px-6 text-center">
                <div className="counter-boot-line flex items-center gap-3">
                    <StudioMark size={26} className="text-[#74a988]" />
                    <span className="font-editorial text-base font-semibold tracking-[-0.025em] text-[#ede9df]">
                        M.F. Miller Supply Co.
                    </span>
                </div>

                {/* Single architectural hairline beam */}
                <div className="mt-5 h-px w-full overflow-hidden bg-[rgba(237,233,223,0.12)]">
                    <div className="counter-boot-bar h-full w-full bg-gradient-to-r from-transparent via-[#74a988] to-[#cf9754]" />
                </div>

                <p
                    className="counter-boot-line mt-3 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-[#8d9189]"
                    style={{ ["--boot-delay" as string]: "120ms" }}
                >
                    Lehigh Valley · Est. 2026
                </p>
            </div>
        </div>
    );
}
