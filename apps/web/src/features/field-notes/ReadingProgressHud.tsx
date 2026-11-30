"use client";

import { useEffect, useState } from "react";

/**
 * Live futuristic dispatch scroll telemetry indicator for long-form Field Notes articles.
 * Displays a 2px pine-to-brass progress hairline and a subtle live % readout in the bottom corner on desktop.
 */
export function ReadingProgressHud({ title }: { title: string }) {
    const [percent, setPercent] = useState(0);

    useEffect(() => {
        let rafId: number | null = null;

        const update = () => {
            rafId = null;
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            if (scrollable <= 0) {
                setPercent(0);
                return;
            }
            const next = Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)));
            setPercent(next);
        };

        const handleScroll = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return (
        <>
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 top-0 z-[65] h-[2px] bg-transparent"
            >
                <div
                    style={{ transform: `scaleX(${percent / 100})` }}
                    className="h-full w-full origin-left bg-gradient-to-r from-accent-fill via-accent to-copper transition-transform duration-100 ease-out"
                />
            </div>

            {percent > 4 ? (
                <div
                    aria-label={`Reading progress for ${title}: ${percent} percent`}
                    className="glass-bar counter-brackets pointer-events-none fixed right-5 bottom-5 z-40 hidden items-center gap-2.5 rounded-lg border border-border px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-secondary md:inline-flex"
                >
                    <span className="alley-led-pine h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    <span>DISPATCH</span>
                    <span className="tabular-nums text-copper">{String(percent).padStart(2, "0")}%</span>
                </div>
            ) : null}
        </>
    );
}
