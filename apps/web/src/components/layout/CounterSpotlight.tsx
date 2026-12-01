"use client";

import { useEffect, useRef } from "react";

const ORB_RADIUS = 260;
const HEADER_OFFSET_PX = 56;

/**
 * Subtle cursor-tracked studio ambient orb (fine pointers only, respects reduced motion).
 *
 * Engineered to eliminate Gecko / Zen Browser WebRender flickering on external monitors:
 * - Lives in a clipped `z-0` layer strictly below the sticky header (`top-14`), behind `<main>` (`z-10`),
 *   so it never overlaps `backdrop-filter` glass bars or foreground text glyphs.
 * - Single square pre-rasterized GPU layer (`contain: strict`, no `border-radius` clip shader) moved
 *   exclusively via damped `translate3d` interpolation, going completely idle when the cursor rests.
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
        let targetX = -9999;
        let targetY = -9999;
        let currentX = -9999;
        let currentY = -9999;
        let hasPosition = false;
        let visible = false;

        const tick = () => {
            rafId = null;
            if (!hasPosition) {
                return;
            }
            const dx = targetX - currentX;
            const dy = targetY - currentY;

            if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
                currentX = targetX;
                currentY = targetY;
                orb.style.transform = `translate3d(${Math.round(currentX - ORB_RADIUS)}px, ${Math.round(currentY - HEADER_OFFSET_PX - ORB_RADIUS)}px, 0)`;
                return;
            }

            currentX += dx * 0.2;
            currentY += dy * 0.2;
            orb.style.transform = `translate3d(${Math.round(currentX - ORB_RADIUS)}px, ${Math.round(currentY - HEADER_OFFSET_PX - ORB_RADIUS)}px, 0)`;
            rafId = window.requestAnimationFrame(tick);
        };

        const handlePointerMove = (event: PointerEvent) => {
            if (event.pointerType === "touch") {
                return;
            }
            targetX = event.clientX;
            targetY = event.clientY;
            if (!hasPosition) {
                currentX = targetX;
                currentY = targetY;
                hasPosition = true;
            }
            if (!visible) {
                visible = true;
                orb.style.opacity = "1";
            }
            if (rafId === null) {
                rafId = window.requestAnimationFrame(tick);
            }
        };

        const hideOrb = () => {
            if (visible) {
                visible = false;
                orb.style.opacity = "0";
            }
        };

        const handleMouseOut = (event: MouseEvent) => {
            if (!event.relatedTarget) {
                hideOrb();
            }
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        window.addEventListener("mouseout", handleMouseOut, { passive: true });
        window.addEventListener("blur", hideOrb, { passive: true });

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("mouseout", handleMouseOut);
            window.removeEventListener("blur", hideOrb);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 bottom-0 top-14 z-0 hidden overflow-hidden md:block"
        >
            <div ref={orbRef} className="studio-cursor-glow" />
        </div>
    );
}
