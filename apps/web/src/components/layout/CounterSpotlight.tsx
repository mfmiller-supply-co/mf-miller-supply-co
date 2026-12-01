"use client";

import { useEffect, useRef } from "react";

const ORB_RADIUS = 280;

/**
 * Subtle cursor-tracked studio specular glow (fine pointers only, respects reduced motion).
 *
 * Uses a single fixed-size, pre-rasterized radial gradient orb translated exclusively via
 * `translate3d` on the GPU compositor thread — zero CSS variable mutations on `<html>` and
 * zero per-frame gradient repaints (eliminates Gecko/Zen WebRender flickering).
 */
export function CounterSpotlight() {
    const orbRef = useRef<HTMLDivElement | null>(null);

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

        const orb = orbRef.current;
        if (!orb) {
            return;
        }

        let rafId: number | null = null;
        let nextX = -9999;
        let nextY = -9999;
        let visible = false;

        const commit = () => {
            rafId = null;
            orb.style.transform = `translate3d(${Math.round(nextX - ORB_RADIUS)}px, ${Math.round(nextY - ORB_RADIUS)}px, 0)`;
            if (!visible) {
                visible = true;
                orb.style.opacity = "1";
            }
        };

        const handlePointerMove = (event: PointerEvent) => {
            if (event.pointerType === "touch") {
                return;
            }
            nextX = event.clientX;
            nextY = event.clientY;
            if (rafId === null) {
                rafId = window.requestAnimationFrame(commit);
            }
        };

        const handlePointerLeave = () => {
            if (visible) {
                visible = false;
                orb.style.opacity = "0";
            }
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", handlePointerLeave, {
            passive: true,
        });
        window.addEventListener("blur", handlePointerLeave, { passive: true });

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
            window.removeEventListener("blur", handlePointerLeave);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return (
        <div
            ref={orbRef}
            aria-hidden="true"
            className="studio-cursor-glow pointer-events-none fixed left-0 top-0 z-20 hidden md:block"
        />
    );
}
