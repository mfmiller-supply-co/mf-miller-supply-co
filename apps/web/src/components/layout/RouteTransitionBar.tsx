"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Linear / Vercel-inspired top 2px hairline progress indicator for client-side route transitions.
 * Starts immediately on internal link taps or command-bus navigation and resolves cleanly on pathname commit.
 */
export function RouteTransitionBar() {
    const pathname = usePathname() || "/";
    const [progress, setProgress] = useState(0);
    const [visible, setVisible] = useState(false);

    const activeRef = useRef(false);
    const trickleRef = useRef<number | null>(null);
    const hideRef = useRef<number | null>(null);
    const safetyRef = useRef<number | null>(null);
    const prevPathRef = useRef(pathname);

    const clearTimers = useCallback(() => {
        if (trickleRef.current !== null) {
            window.clearInterval(trickleRef.current);
            trickleRef.current = null;
        }
        if (hideRef.current !== null) {
            window.clearTimeout(hideRef.current);
            hideRef.current = null;
        }
        if (safetyRef.current !== null) {
            window.clearTimeout(safetyRef.current);
            safetyRef.current = null;
        }
    }, []);

    const finish = useCallback(() => {
        if (!activeRef.current) {
            return;
        }
        activeRef.current = false;
        clearTimers();
        setProgress(100);
        hideRef.current = window.setTimeout(() => {
            setVisible(false);
            setProgress(0);
        }, 260);
    }, [clearTimers]);

    const start = useCallback(() => {
        clearTimers();
        activeRef.current = true;
        setVisible(true);
        setProgress(18);

        trickleRef.current = window.setInterval(() => {
            setProgress((prev) => {
                if (prev >= 86) {
                    return prev;
                }
                const step = prev < 50 ? 14 : prev < 72 ? 6 : 2.5;
                return Math.min(86, prev + step);
            });
        }, 120);

        safetyRef.current = window.setTimeout(() => {
            finish();
        }, 3500);
    }, [clearTimers, finish]);

    useEffect(() => {
        if (prevPathRef.current !== pathname) {
            prevPathRef.current = pathname;
            finish();
        }
    }, [pathname, finish]);

    useEffect(() => {
        const handleNavStart = () => start();

        const handleDocumentClick = (event: MouseEvent) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }
            const target = event.target;
            if (!(target instanceof Element)) {
                return;
            }
            const anchor = target.closest("a[href]");
            if (!(anchor instanceof HTMLAnchorElement)) {
                return;
            }
            if (anchor.target && anchor.target !== "_self") {
                return;
            }
            if (anchor.hasAttribute("download")) {
                return;
            }

            try {
                const url = new URL(anchor.href, window.location.href);
                if (url.origin !== window.location.origin) {
                    return;
                }
                const nextPath = url.pathname.replace(/\/$/, "") || "/";
                const currentPath = window.location.pathname.replace(/\/$/, "") || "/";
                if (nextPath === currentPath) {
                    return;
                }
                start();
            } catch {
                // Ignore malformed hrefs
            }
        };

        window.addEventListener("studio:nav-start", handleNavStart);
        document.addEventListener("click", handleDocumentClick, true);
        return () => {
            window.removeEventListener("studio:nav-start", handleNavStart);
            document.removeEventListener("click", handleDocumentClick, true);
            clearTimers();
        };
    }, [start, clearTimers]);

    return (
        <div
            aria-hidden="true"
            data-testid="route-progress-bar"
            className={`pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] transition-opacity duration-200 ${
                visible ? "opacity-100" : "opacity-0"
            }`}
        >
            <div
                style={{
                    transform: `scaleX(${progress / 100})`,
                    transition:
                        progress === 100
                            ? "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)"
                            : "transform 160ms ease-out",
                }}
                className="h-full w-full origin-left bg-gradient-to-r from-accent-fill via-accent to-ink/80 shadow-[0_0_10px_color-mix(in_srgb,var(--accent)_55%,transparent)]"
            />
        </div>
    );
}
