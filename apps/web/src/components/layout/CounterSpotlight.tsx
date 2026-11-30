"use client";

import { useEffect } from "react";

/**
 * Subtle cursor-tracked overhead counter specular light (fine pointers only, respects reduced motion).
 * Updates --cursor-x / --cursor-y on the document root via rAF with zero React re-renders.
 */
export function CounterSpotlight() {
    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }
        const finePointer = window.matchMedia("(pointer: fine)").matches;
        const reduced =
            window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
            document.documentElement.dataset.reducedMotion === "reduce";
        if (!finePointer || reduced) {
            return;
        }

        let rafId: number | null = null;
        let nextX = -1000;
        let nextY = -1000;

        const commit = () => {
            rafId = null;
            document.documentElement.style.setProperty("--cursor-x", `${nextX}px`);
            document.documentElement.style.setProperty("--cursor-y", `${nextY}px`);
        };

        const handlePointerMove = (event: PointerEvent) => {
            nextX = event.clientX;
            nextY = event.clientY;
            if (rafId === null) {
                rafId = window.requestAnimationFrame(commit);
            }
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className="counter-cursor-glow pointer-events-none fixed inset-0 z-30 hidden md:block"
        />
    );
}
