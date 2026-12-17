"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { ArticleShareMenu } from "@/features/field-notes/ArticleShareMenu";

export interface ReadingProgressHudProps {
    slug: string;
    title: string;
    summary: string;
}

/**
 * Reading telemetry hairline + floating sticky Jump-to-Top and Share dock for Field Notes articles.
 * Appears once scrolled into the article, stays clear of MobileBottomNav on phones, and uses a
 * solid hairline surface (zero static backdrop-filter) for crisp cross-browser scrolling.
 */
export function ReadingProgressHud({ slug, title, summary }: ReadingProgressHudProps) {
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
                        aria-label={`Jump to top (${percent}% read)`}
                        data-testid="article-jump-top-btn"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-l-full px-3 py-1.5 font-mono text-[0.72rem] tracking-[0.06em] text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:px-3.5"
                    >
                        <ArrowUp className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        <span className="tabular-nums text-ink">{String(percent).padStart(2, "0")}%</span>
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
