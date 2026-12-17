"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { ArticleShareMenu } from "@/features/field-notes/ArticleShareMenu";

export interface ReadingProgressHudProps {
    slug: string;
    title: string;
    summary: string;
    readingTimeMinutes: number;
}

const RING_RADIUS = 9;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatRemainingShort(readingTimeMinutes: number, percent: number): string {
    if (percent >= 98) {
        return "Done";
    }
    const remaining = Math.max(1, Math.ceil((readingTimeMinutes * (100 - percent)) / 100));
    return `${remaining}m left`;
}

/**
 * Full-width page-length scroll rail + floating sticky Jump-to-Top and Share dock for Field Notes.
 * Appears once scrolled into the article, stays clear of MobileBottomNav on phones, and uses a
 * solid hairline surface (zero static backdrop-filter) for crisp cross-browser scrolling.
 */
export function ReadingProgressHud({ slug, title, summary, readingTimeMinutes }: ReadingProgressHudProps) {
    const [percent, setPercent] = useState(0);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let rafId: number | null = null;

        const update = () => {
            rafId = null;
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            if (scrollable <= 0) {
                setPercent(0);
                setVisible(false);
                return;
            }
            const next = Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)));
            setPercent(next);
            setVisible(window.scrollY > 180 || next > 4);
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

    const scrollToTop = () => {
        const reduced =
            window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
            document.documentElement.dataset.reducedMotion === "reduce";
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    };

    const ringOffset = RING_CIRCUMFERENCE * (1 - percent / 100);
    const remainingLabel = formatRemainingShort(readingTimeMinutes, percent);

    return (
        <>
            <div
                role="progressbar"
                aria-label={`Page length reading progress for ${title}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                data-no-print="true"
                data-testid="article-scroll-track"
                className="pointer-events-none fixed inset-x-0 top-0 z-[65] h-[3px] bg-border/50"
            >
                <div
                    style={{ transform: `scaleX(${percent / 100})` }}
                    className="h-full w-full origin-left bg-gradient-to-r from-accent-fill via-accent to-copper transition-transform duration-100 ease-out"
                />
            </div>

            {visible ? (
                <div
                    role="region"
                    aria-label={`Article controls for ${title}`}
                    data-no-print="true"
                    data-testid="article-floating-dock"
                    className="fixed right-3 bottom-24 z-40 inline-flex items-center rounded-full border border-border-strong bg-surface shadow-[var(--shadow-panel)] md:right-5 md:bottom-5"
                >
                    <button
                        type="button"
                        onClick={scrollToTop}
                        aria-label={`Jump to top (${percent}% read, ${remainingLabel})`}
                        data-testid="article-jump-top-btn"
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-l-full px-3 py-1.5 font-mono text-[0.72rem] tracking-[0.04em] text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:px-3.5"
                    >
                        <span className="relative inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center">
                            <svg
                                viewBox="0 0 22 22"
                                className="h-[22px] w-[22px] -rotate-90"
                                aria-hidden="true"
                            >
                                <circle
                                    cx="11"
                                    cy="11"
                                    r={RING_RADIUS}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    className="text-border-strong"
                                />
                                <circle
                                    cx="11"
                                    cy="11"
                                    r={RING_RADIUS}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    strokeDasharray={RING_CIRCUMFERENCE}
                                    strokeDashoffset={ringOffset}
                                    className="text-accent transition-[stroke-dashoffset] duration-100 ease-out"
                                />
                            </svg>
                            <ArrowUp
                                className="absolute h-3 w-3 text-ink"
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </span>
                        <span className="tabular-nums font-medium text-ink">
                            {String(percent).padStart(2, "0")}%
                        </span>
                        <span className="hidden text-ink-muted sm:inline" aria-hidden="true">
                            ·
                        </span>
                        <span className="hidden tabular-nums text-ink-muted sm:inline">{remainingLabel}</span>
                    </button>

                    <span className="h-4 w-px bg-border" aria-hidden="true" />

                    <ArticleShareMenu
                        slug={slug}
                        title={title}
                        summary={summary}
                        align="right"
                        placement="top"
                        variant="dock"
                        testIdPrefix="article-dock-share"
                    />
                </div>
            ) : null}
        </>
    );
}
