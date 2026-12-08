"use client";

import type {
    ArticleFrontmatter,
    CompanyInfo,
    ExperimentFrontmatter,
    OpenWorkFrontmatter,
    ProductFrontmatter,
} from "@studio/contracts";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Plus, Scissors, Stamp } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CatalogEngraving } from "@/components/studio/CatalogEngravings";
import { ShotDispersionExplorer } from "@/features/lab/ShotDispersionExplorer";
import { playDetentClick } from "@/lib/detent-audio";

interface CatalogHomeSpreadProps {
    company: CompanyInfo;
    products: Array<{ frontmatter: ProductFrontmatter }>;
    openWorks: Array<{ frontmatter: OpenWorkFrontmatter }>;
    articles: Array<{ frontmatter: ArticleFrontmatter; readingTimeMinutes: number }>;
    experiments: Array<{ frontmatter: ExperimentFrontmatter }>;
}

const CATALOG_COPY: Record<
    ProductFrontmatter["accentTheme"],
    {
        lotNo: string;
        department: string;
        subtitle: string;
        price: string;
        spec: string;
        blurb: string;
    }
> = {
    homeberry: {
        lotNo: "NO. 26M-001",
        department: "DOMESTIC",
        subtitle: "Family Workspace · iPhone, iPad & Mac",
        price: "Free Personal · One-Time Family",
        spec: "Local SQLite · E2EE Sync · Swift 6 & Rust",
        blurb: "Offline family pages, Family Map, Connections graph, and caregiver PDFs — encrypted over iCloud, Wi-Fi, native Hub, or optional Cloud Hub.",
    },
    dispersion: {
        lotNo: "NO. 26M-002",
        department: "SPORTING",
        subtitle: "Offline Golf GPS · iOS",
        price: "$0.00 / Yr · Free",
        spec: "32,579 Courses · 8.8 MB Atlas",
        blurb: "Models every club as a 2D Gaussian spread rather than a single optimistic yardage — bundled completely offline.",
    },
    sentinel: {
        lotNo: "NO. 26M-003",
        department: "TELEGRAPH",
        subtitle: "Household Control Plane · Linux & macOS",
        price: "Open Source · Apache 2.0",
        spec: "Single Rust Binary · 3D Twin · v0.4.0",
        blurb: "Interactive 3D spatial house twin (.stwin), local smart-home & doorbell cameras, Apple HomeKit bridging, and a house registry on your LAN.",
    },
};

const SHIPPING_METHODS = [
    { id: "wire", label: "Direct Wire (HTTPS) · Free" },
    { id: "lan", label: "Local LAN · Zero Cloud" },
    { id: "boxcar", label: "Self-Hosted Docker · Free" },
] as const;

const MOBILE_PAGES = [
    { numeral: "I", label: "Cover" },
    { numeral: "II", label: "Homeberry" },
    { numeral: "III", label: "Dispersion" },
    { numeral: "IV", label: "Sentinel" },
    { numeral: "V", label: "Index" },
    { numeral: "VI", label: "Order" },
] as const;

export function CatalogHomeSpread({
    company,
    products,
    openWorks,
    articles,
    experiments,
}: CatalogHomeSpreadProps) {
    const [crateSlugs, setCrateSlugs] = useState<string[]>(["homeberry", "sentinel"]);
    const [shipping, setShipping] = useState<string>("wire");
    const [stamped, setStamped] = useState(false);

    // Mobile flip-book state
    const [pageIndex, setPageIndex] = useState(0);
    const [turnDir, setTurnDir] = useState<"next" | "prev">("next");
    const stageRef = useRef<HTMLDivElement | null>(null);
    const pageCardRef = useRef<HTMLDivElement | null>(null);
    const pageIndexRef = useRef(pageIndex);

    useEffect(() => {
        pageIndexRef.current = pageIndex;
    }, [pageIndex]);

    const goToPage = useCallback((nextIdx: number) => {
        const clamped = Math.max(0, Math.min(MOBILE_PAGES.length - 1, nextIdx));
        if (clamped === pageIndexRef.current) {
            return;
        }
        playDetentClick("dial");
        setTurnDir(clamped > pageIndexRef.current ? "next" : "prev");
        pageIndexRef.current = clamped;
        setPageIndex(clamped);
    }, []);

    // Native 120fps horizontal swipe physics for turning catalog pages on mobile
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) {
            return;
        }

        let startX = 0;
        let startY = 0;
        let lastX = 0;
        let lastTime = 0;
        let velocityX = 0;
        let active = false;
        let lockedAxis: "x" | "y" | null = null;
        let currentDx = 0;
        let rafId: number | null = null;

        const commitFrame = () => {
            rafId = null;
            const card = pageCardRef.current;
            if (!card) {
                return;
            }
            const idx = pageIndexRef.current;
            const atStart = idx === 0 && currentDx > 0;
            const atEnd = idx === MOBILE_PAGES.length - 1 && currentDx < 0;
            const dampedDx = atStart || atEnd ? currentDx * 0.24 : currentDx;
            const rotateY = Math.max(-14, Math.min(14, (dampedDx / 280) * 11));
            card.style.transform = `translate3d(${dampedDx.toFixed(1)}px, 0, 0) rotateY(${rotateY.toFixed(2)}deg)`;
        };

        const onTouchStart = (e: TouchEvent) => {
            if (e.touches.length !== 1) {
                return;
            }
            const t = e.touches[0];
            if (!t) {
                return;
            }
            startX = t.clientX;
            startY = t.clientY;
            lastX = t.clientX;
            lastTime = performance.now();
            velocityX = 0;
            currentDx = 0;
            lockedAxis = null;
            active = true;
            if (pageCardRef.current) {
                pageCardRef.current.style.transition = "none";
            }
        };

        const onTouchMove = (e: TouchEvent) => {
            if (!active) {
                return;
            }
            const t = e.touches[0];
            if (!t) {
                return;
            }
            const dx = t.clientX - startX;
            const dy = t.clientY - startY;

            if (lockedAxis === null) {
                if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
                    return;
                }
                lockedAxis = Math.abs(dx) > Math.abs(dy) * 1.15 ? "x" : "y";
                if (lockedAxis === "y") {
                    active = false;
                    return;
                }
            }

            if (e.cancelable) {
                e.preventDefault();
            }

            const now = performance.now();
            const dt = now - lastTime;
            if (dt >= 4) {
                velocityX = velocityX * 0.35 + ((t.clientX - lastX) / dt) * 0.65;
                lastX = t.clientX;
                lastTime = now;
            }

            currentDx = dx;
            if (rafId === null) {
                rafId = window.requestAnimationFrame(commitFrame);
            }
        };

        const onTouchEnd = () => {
            if (!active) {
                return;
            }
            active = false;
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }

            const dx = currentDx;
            const vx = velocityX;
            currentDx = 0;
            velocityX = 0;

            const idx = pageIndexRef.current;
            const shouldNext = (dx < -54 || (dx < -20 && vx < -0.35)) && idx < MOBILE_PAGES.length - 1;
            const shouldPrev = (dx > 54 || (dx > 20 && vx > 0.35)) && idx > 0;

            const card = pageCardRef.current;
            if (card) {
                card.style.transform = "";
                card.style.transition = "";
            }

            if (shouldNext) {
                goToPage(idx + 1);
            } else if (shouldPrev) {
                goToPage(idx - 1);
            } else if (card && Math.abs(dx) > 4) {
                card.style.transition = "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)";
                card.style.transform = "translate3d(0, 0, 0) rotateY(0deg)";
            }
        };

        stage.addEventListener("touchstart", onTouchStart, { passive: true });
        stage.addEventListener("touchmove", onTouchMove, { passive: false });
        stage.addEventListener("touchend", onTouchEnd, { passive: true });
        stage.addEventListener("touchcancel", onTouchEnd, { passive: true });

        return () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
            stage.removeEventListener("touchstart", onTouchStart);
            stage.removeEventListener("touchmove", onTouchMove);
            stage.removeEventListener("touchend", onTouchEnd);
            stage.removeEventListener("touchcancel", onTouchEnd);
        };
    }, [goToPage]);

    const toggleCrateItem = (slug: string) => {
        playDetentClick("switch");
        setStamped(false);
        setCrateSlugs((prev) =>
            prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
        );
    };

    const selectedProducts = products.filter((p) => crateSlugs.includes(p.frontmatter.slug));
    const activeProductForMobile =
        pageIndex >= 1 && pageIndex <= 3 ? products[pageIndex - 1]?.frontmatter : undefined;

    return (
        <div
            data-testid="catalog-home-spread"
            className="mx-auto max-w-[var(--studio-max-width)] px-4 py-3 sm:px-6 md:py-10"
        >
            {/* =================================================================
                MOBILE: TACTILE SWIPE-THROUGH PRINTED CATALOG BOOKLET (< 768px)
                ================================================================= */}
            <div className="space-y-2.5 md:hidden" data-testid="catalog-mobile-book">
                {/* Compact Roman-numeral page index strip */}
                <div
                    className="grid grid-cols-6 gap-1 border border-[var(--cat-rule)] bg-[var(--cat-inset)] p-1 font-mono text-[0.64rem] uppercase"
                    role="tablist"
                    aria-label="Catalog pages"
                >
                    {MOBILE_PAGES.map((pg, idx) => {
                        const active = pageIndex === idx;
                        return (
                            <button
                                key={pg.numeral}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                data-testid={`catalog-page-tab-${idx}`}
                                onClick={() => goToPage(idx)}
                                className={`min-h-[34px] border transition-colors cursor-pointer ${
                                    active
                                        ? "border-[var(--cat-rule)] bg-[var(--accent-fill)] font-bold text-[var(--cat-crimson-ink)]"
                                        : "border-transparent text-[var(--cat-ink-soft)] hover:bg-[var(--cat-page)]"
                                }`}
                            >
                                {pg.numeral}
                            </button>
                        );
                    })}
                </div>

                {/* Physical paper page stage */}
                <div ref={stageRef} className="catalog-book-stage overflow-x-clip pr-2 pb-2">
                    <div
                        ref={pageCardRef}
                        key={pageIndex}
                        data-testid="catalog-mobile-page"
                        className={`catalog-book-page ${
                            pageIndex < MOBILE_PAGES.length - 1 ? "catalog-page-curl" : ""
                        } ${
                            turnDir === "next" ? "catalog-page-enter-next" : "catalog-page-enter-prev"
                        } flex min-h-[480px] flex-col justify-between p-4 pl-5`}
                    >
                        {/* Page header folio */}
                        <div className="flex items-center justify-between border-b border-[var(--cat-rule)]/60 pb-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[var(--cat-ink-muted)]">
                            <span className="font-bold text-[var(--cat-crimson)]">
                                Page 0{pageIndex + 1} / 0{MOBILE_PAGES.length}
                            </span>
                            <span>{MOBILE_PAGES[pageIndex]?.label}</span>
                        </div>

                        {/* PAGE 1: COVER */}
                        {pageIndex === 0 ? (
                            <div className="my-auto py-4 text-center space-y-4">
                                <p className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[var(--cat-crimson)]">
                                    Catalogue No. 26 · Est. 2026
                                </p>
                                <h1 className="catalog-woodtype text-3xl leading-[1.06] text-[var(--cat-ink)]">
                                    M. F. Miller Supply Co.
                                </h1>
                                <div className="mx-auto w-24 catalog-rule-heavy" />
                                <p className="font-editorial text-lg italic leading-snug text-[var(--cat-ink)]">
                                    {company.tagline}
                                </p>
                                <p className="mx-auto max-w-[30ch] font-editorial text-sm leading-relaxed text-[var(--cat-ink-soft)]">
                                    Independent local-first software built by {company.founder.name} in
                                    Pennsylvania&rsquo;s Lehigh Valley. Zero trackers, zero cloud rent.
                                </p>
                                <div className="mx-auto inline-grid grid-cols-3 divide-x divide-[var(--cat-rule)]/40 border border-[var(--cat-rule)] bg-[var(--cat-inset)] font-mono text-[0.62rem] uppercase">
                                    <div className="px-3 py-1.5">
                                        <div className="font-bold text-[var(--cat-ink)]">3</div>
                                        <div className="text-[var(--cat-ink-muted)]">Goods</div>
                                    </div>
                                    <div className="px-3 py-1.5">
                                        <div className="font-bold text-[var(--cat-crimson)]">
                                            {openWorks.length}
                                        </div>
                                        <div className="text-[var(--cat-ink-muted)]">Open</div>
                                    </div>
                                    <div className="px-3 py-1.5">
                                        <div className="font-bold text-[var(--cat-pine)]">0</div>
                                        <div className="text-[var(--cat-ink-muted)]">Trackers</div>
                                    </div>
                                </div>
                                <div className="pt-1">
                                    <button
                                        type="button"
                                        onClick={() => goToPage(1)}
                                        className="catalog-price-ribbon inline-flex min-h-[40px] items-center gap-2 px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer"
                                    >
                                        Open Catalogue →
                                    </button>
                                </div>
                            </div>
                        ) : null}

                        {/* PAGES 2–4: MERCHANDISE PLATES */}
                        {activeProductForMobile
                            ? (() => {
                                  const p = activeProductForMobile;
                                  const meta = CATALOG_COPY[p.accentTheme];
                                  const inCrate = crateSlugs.includes(p.slug);
                                  return (
                                      <div className="my-auto py-2.5 space-y-2.5">
                                          <div className="flex items-center justify-between font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em]">
                                              <span className="text-[var(--cat-crimson)]">{meta.lotNo}</span>
                                              <span className="text-[var(--cat-ink-soft)]">
                                                  {meta.department}
                                              </span>
                                          </div>

                                          <div className="catalog-engraving-plate flex items-center justify-center p-2 [&_svg]:max-h-[124px]">
                                              <CatalogEngraving theme={p.accentTheme} />
                                          </div>

                                          <div className="space-y-1 text-center">
                                              <h2 className="catalog-woodtype text-2xl leading-none text-[var(--cat-ink)]">
                                                  {p.name}
                                              </h2>
                                              <p className="font-editorial text-xs italic text-[var(--cat-ink-soft)]">
                                                  {meta.subtitle}
                                              </p>
                                              <div className="pt-0.5">
                                                  <span className="catalog-price-ribbon inline-block px-3 py-0.5 font-mono text-[0.65rem] font-bold uppercase tracking-[0.1em]">
                                                      {meta.price}
                                                  </span>
                                              </div>
                                          </div>

                                          <p className="text-center font-editorial text-[0.84rem] leading-snug text-[var(--cat-ink)]">
                                              {meta.blurb}
                                          </p>

                                          <div className="border-y border-dashed border-[var(--cat-rule)]/50 py-1 text-center font-mono text-[0.62rem] text-[var(--cat-ink-muted)]">
                                              {meta.spec}
                                          </div>

                                          <div className="grid grid-cols-2 gap-2">
                                              <button
                                                  type="button"
                                                  onClick={() => toggleCrateItem(p.slug)}
                                                  data-testid={`catalog-mobile-crate-btn-${p.slug}`}
                                                  className={`flex min-h-[38px] items-center justify-center gap-1.5 border border-[var(--cat-rule)] px-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.06em] cursor-pointer ${
                                                      inCrate
                                                          ? "bg-[var(--cat-pine)] text-[var(--cat-bg)]"
                                                          : "bg-[var(--cat-inset)] text-[var(--cat-ink)]"
                                                  }`}
                                              >
                                                  {inCrate ? (
                                                      <>
                                                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                                          Clipped
                                                      </>
                                                  ) : (
                                                      <>
                                                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                                          Clip Item
                                                      </>
                                                  )}
                                              </button>
                                              <Link
                                                  href={`/products/${p.slug}`}
                                                  className="flex min-h-[38px] items-center justify-center border border-[var(--cat-rule)] bg-[var(--cat-page-bright)] px-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.06em] text-[var(--cat-crimson)]"
                                              >
                                                  Spec Sheet →
                                              </Link>
                                          </div>
                                      </div>
                                  );
                              })()
                            : null}

                        {/* PAGE 5: OPEN PARTS, LAB & ALMANAC */}
                        {pageIndex === 4 ? (
                            <div className="my-auto py-4 space-y-5">
                                <div className="space-y-2">
                                    <h2 className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[var(--cat-crimson)]">
                                        ✦ Open-Source Parts (Gratis)
                                    </h2>
                                    <ul className="divide-y divide-dashed divide-[var(--cat-rule)]/45 border-y border-[var(--cat-rule)]">
                                        {openWorks.slice(0, 5).map(({ frontmatter: w }) => (
                                            <li key={w.slug} className="py-1.5">
                                                <Link
                                                    href={`/open-works/${w.slug}`}
                                                    className="flex items-center justify-between gap-2 font-mono text-xs font-bold text-[var(--cat-ink)]"
                                                >
                                                    <span>{w.name}</span>
                                                    <span className="text-[0.62rem] text-[var(--cat-crimson)]">
                                                        {w.license} →
                                                    </span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                    {openWorks.length > 5 ? (
                                        <Link
                                            href="/open-works"
                                            className="inline-block font-mono text-[0.64rem] font-bold uppercase tracking-[0.1em] text-[var(--cat-crimson)] underline underline-offset-4"
                                        >
                                            All {openWorks.length} Open Parts →
                                        </Link>
                                    ) : null}
                                </div>

                                <div className="space-y-2">
                                    <h2 className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[var(--cat-crimson)]">
                                        ✦ Bench Almanac &amp; Lab
                                    </h2>
                                    <ul className="space-y-1.5 font-editorial text-sm">
                                        {articles.map(({ frontmatter: a }) => (
                                            <li key={a.slug}>
                                                <Link
                                                    href={`/field-notes/${a.slug}`}
                                                    className="text-[var(--cat-ink)] underline decoration-[var(--cat-rule)]/40 underline-offset-4 hover:text-[var(--cat-crimson)]"
                                                >
                                                    {a.title}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                    <Link
                                        href="/lab"
                                        className="mt-2 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 border border-[var(--cat-rule)] bg-[var(--cat-inset)] font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[var(--cat-ink)]"
                                    >
                                        Try Live Rust / WASM Demonstrators →
                                    </Link>
                                </div>
                            </div>
                        ) : null}

                        {/* PAGE 6: SCISSOR-CUT ORDER BLANK */}
                        {pageIndex === 5 ? (
                            <div className="my-auto py-4 space-y-4">
                                <div className="flex items-center justify-between border-b border-dashed border-[var(--cat-rule)] pb-2 font-mono text-[0.66rem] font-bold uppercase text-[var(--cat-crimson)]">
                                    <span className="inline-flex items-center gap-1">
                                        <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                                        Order Blank No. 26
                                    </span>
                                    <span>$0.00 Due</span>
                                </div>

                                {selectedProducts.length === 0 ? (
                                    <p className="py-3 text-center font-editorial text-sm italic text-[var(--cat-ink-soft)]">
                                        Flip back to Pages II–IV to clip items into your crate.
                                    </p>
                                ) : (
                                    <ul className="divide-y divide-dashed divide-[var(--cat-rule)]/45 border-y border-[var(--cat-rule)] font-mono text-xs">
                                        {selectedProducts.map(({ frontmatter: p }) => (
                                            <li
                                                key={p.slug}
                                                className="flex items-center justify-between py-2"
                                            >
                                                <span className="font-bold text-[var(--cat-ink)]">
                                                    {p.name}
                                                </span>
                                                <div className="flex items-center gap-2.5">
                                                    <span className="text-[var(--cat-pine)]">$0.00</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleCrateItem(p.slug)}
                                                        className="text-[0.62rem] uppercase text-[var(--cat-crimson)] underline cursor-pointer"
                                                    >
                                                        Drop
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {stamped ? (
                                    <div
                                        data-testid="catalog-mobile-stamped"
                                        className="catalog-rubber-stamp p-2.5 text-center font-mono text-[0.68rem] font-bold uppercase tracking-[0.12em]"
                                    >
                                        ★ Paid in Full · Warranted Genuine ★
                                    </div>
                                ) : null}

                                <div className="space-y-2">
                                    <button
                                        type="button"
                                        data-testid="catalog-mobile-stamp-btn"
                                        onClick={() => {
                                            playDetentClick("stamp");
                                            setStamped(true);
                                        }}
                                        className="catalog-price-ribbon flex min-h-[44px] w-full items-center justify-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.1em] cursor-pointer"
                                    >
                                        <Stamp className="h-4 w-4" aria-hidden="true" />
                                        {stamped ? "Stamped!" : "Stamp Order"}
                                    </button>
                                    <Link
                                        href="/contact"
                                        className="flex min-h-[40px] w-full items-center justify-center border border-[var(--cat-rule)] bg-[var(--cat-inset)] px-3 py-2 text-center font-mono text-[0.64rem] font-bold uppercase tracking-[0.08em] text-[var(--cat-ink)]"
                                    >
                                        Write Proprietor · {company.contactEmail}
                                    </Link>
                                </div>
                            </div>
                        ) : null}

                        {/* Bottom page turn bar */}
                        <div className="flex items-center justify-between border-t border-[var(--cat-rule)]/50 pt-2.5 font-mono text-[0.64rem] uppercase tracking-[0.1em] text-[var(--cat-ink-muted)]">
                            <button
                                type="button"
                                disabled={pageIndex === 0}
                                onClick={() => goToPage(pageIndex - 1)}
                                data-testid="catalog-prev-page"
                                className="inline-flex min-h-[36px] items-center gap-1 font-bold text-[var(--cat-ink)] disabled:opacity-30 cursor-pointer"
                            >
                                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                Prev
                            </button>
                            <span className="italic normal-case font-editorial text-xs">
                                Swipe to turn page
                            </span>
                            <button
                                type="button"
                                disabled={pageIndex === MOBILE_PAGES.length - 1}
                                onClick={() => goToPage(pageIndex + 1)}
                                data-testid="catalog-next-page"
                                className="inline-flex min-h-[36px] items-center gap-1 pr-3 font-bold text-[var(--cat-crimson)] disabled:opacity-30 cursor-pointer"
                            >
                                Next
                                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* =================================================================
                DESKTOP: REFINED 1897 EDITORIAL MAIL-ORDER FOLIO (>= 768px)
                ================================================================= */}
            <div className="hidden space-y-12 md:block">
                {/* Restrained Front-Cover Plate */}
                <section className="catalog-double-frame p-7 lg:p-9">
                    <div className="flex items-center justify-between border-b border-[var(--cat-rule)] pb-2.5 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-[var(--cat-ink-muted)]">
                        <span>Vol. I · Catalogue No. 26</span>
                        <span className="font-bold text-[var(--cat-crimson)]">
                            Lehigh Valley, Pennsylvania
                        </span>
                    </div>

                    <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-8">
                            <h1 className="catalog-woodtype text-4xl leading-[1.04] text-[var(--cat-ink)] lg:text-5xl">
                                {company.tagline}
                            </h1>
                            <p className="max-w-xl font-editorial text-lg leading-relaxed text-[var(--cat-ink-soft)]">
                                Independent, local-first software built by{" "}
                                <Link
                                    href="/about"
                                    className="font-semibold text-[var(--cat-ink)] underline decoration-[var(--cat-crimson)] underline-offset-4 hover:text-[var(--cat-crimson)]"
                                >
                                    {company.founder.name}
                                </Link>
                                . Single binaries, local SQLite, zero trackers, and zero cloud rent.
                            </p>
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <a
                                    href="#sears-department-goods"
                                    className="catalog-price-ribbon inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em]"
                                >
                                    Browse Goods ↓
                                </a>
                                <a
                                    href="#sears-order-blank"
                                    className="inline-flex items-center gap-1.5 border border-dashed border-[var(--cat-rule)] bg-[var(--cat-page-bright)] px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[var(--cat-ink)] hover:bg-[var(--cat-bg)]"
                                >
                                    <Scissors
                                        className="h-3.5 w-3.5 text-[var(--cat-crimson)]"
                                        aria-hidden="true"
                                    />
                                    Order Blank ({crateSlugs.length})
                                </a>
                            </div>
                        </div>

                        <aside className="border border-[var(--cat-rule)] bg-[var(--cat-inset)] p-4 text-center space-y-2 lg:col-span-4">
                            <div className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[var(--cat-crimson)]">
                                ✦ Warranted Genuine ✦
                            </div>
                            <p className="font-editorial text-sm italic text-[var(--cat-ink)]">
                                Local-first tools shipped without subscriptions, tracking pixels, or mandatory
                                accounts.
                            </p>
                            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[0.64rem] uppercase">
                                <div className="border border-[var(--cat-rule)]/40 bg-[var(--cat-page)] py-1">
                                    <strong className="text-[var(--cat-ink)]">0</strong> Trackers
                                </div>
                                <div className="border border-[var(--cat-rule)]/40 bg-[var(--cat-page)] py-1">
                                    <strong className="text-[var(--cat-crimson)]">{openWorks.length}</strong>{" "}
                                    Open Repos
                                </div>
                            </div>
                        </aside>
                    </div>
                </section>

                {/* Department I — 3-Column Merchandise Plates (Crisp & Concise) */}
                <section id="sears-department-goods" className="space-y-6">
                    <div className="flex items-end justify-between border-b-2 border-[var(--cat-rule)] pb-2">
                        <div>
                            <p className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.18em] text-[var(--cat-crimson)]">
                                ✦ Dept. I · Staple Goods
                            </p>
                            <h2 className="catalog-woodtype mt-0.5 text-3xl text-[var(--cat-ink)]">
                                Software Built to Keep
                            </h2>
                        </div>
                        <Link
                            href="/products"
                            className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[var(--cat-crimson)] underline underline-offset-4 hover:text-[var(--cat-ink)]"
                        >
                            All Specifications →
                        </Link>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        {products.map(({ frontmatter: p }) => {
                            const meta = CATALOG_COPY[p.accentTheme];
                            const inCrate = crateSlugs.includes(p.slug);
                            return (
                                <article
                                    key={p.slug}
                                    data-testid={`catalog-item-${p.slug}`}
                                    className="catalog-double-frame flex flex-col justify-between p-5"
                                >
                                    <div className="space-y-3.5">
                                        <div className="flex items-center justify-between border-b border-[var(--cat-rule)] pb-1.5 font-mono text-[0.64rem] font-bold uppercase tracking-[0.12em]">
                                            <span className="text-[var(--cat-crimson)]">{meta.lotNo}</span>
                                            <span className="text-[var(--cat-ink-muted)]">
                                                {meta.department}
                                            </span>
                                        </div>

                                        <div className="catalog-engraving-plate flex items-center justify-center p-3">
                                            <CatalogEngraving theme={p.accentTheme} />
                                        </div>

                                        <div className="space-y-1.5 text-center">
                                            <h3 className="catalog-woodtype text-2xl leading-none text-[var(--cat-ink)]">
                                                <Link
                                                    href={`/products/${p.slug}`}
                                                    className="hover:text-[var(--cat-crimson)] hover:underline"
                                                >
                                                    {p.name}
                                                </Link>
                                            </h3>
                                            <p className="font-editorial text-xs italic text-[var(--cat-ink-soft)]">
                                                {meta.subtitle}
                                            </p>
                                            <div className="pt-1">
                                                <span className="catalog-price-ribbon inline-block px-2.5 py-0.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em]">
                                                    {meta.price}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="font-editorial text-sm leading-relaxed text-[var(--cat-ink)]">
                                            {meta.blurb}
                                        </p>

                                        <p className="border-t border-dashed border-[var(--cat-rule)]/50 pt-2 font-mono text-[0.66rem] text-[var(--cat-ink-muted)]">
                                            {meta.spec}
                                        </p>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => toggleCrateItem(p.slug)}
                                            data-testid={`catalog-crate-btn-${p.slug}`}
                                            className={`flex min-h-[38px] items-center justify-center gap-1.5 border border-[var(--cat-rule)] px-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                                                inCrate
                                                    ? "bg-[var(--cat-pine)] text-[var(--cat-bg)]"
                                                    : "bg-[var(--cat-inset)] text-[var(--cat-ink)] hover:bg-[var(--cat-bg)]"
                                            }`}
                                        >
                                            {inCrate ? (
                                                <>
                                                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                                    Clipped
                                                </>
                                            ) : (
                                                <>
                                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                                    Clip Item
                                                </>
                                            )}
                                        </button>
                                        <Link
                                            href={`/products/${p.slug}`}
                                            className="flex min-h-[38px] items-center justify-center border border-[var(--cat-rule)] bg-[var(--cat-page-bright)] px-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.06em] text-[var(--cat-crimson)] hover:bg-[var(--accent-fill)] hover:text-[var(--cat-crimson-ink)]"
                                        >
                                            Spec Sheet →
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>

                {/* Department II & III — Open Works + Almanac Side by Side */}
                <section className="grid gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        <div className="flex items-end justify-between border-b-2 border-[var(--cat-rule)] pb-2">
                            <h2 className="catalog-woodtype text-xl text-[var(--cat-ink)]">
                                Dept. II · Open-Source Parts
                            </h2>
                            <Link
                                href="/open-works"
                                className="font-mono text-[0.68rem] font-bold uppercase text-[var(--cat-crimson)] hover:underline"
                            >
                                All Parts →
                            </Link>
                        </div>
                        <ul className="divide-y divide-[var(--cat-rule)]/35 border-2 border-[var(--cat-rule)] bg-[var(--cat-page)]">
                            {openWorks.map(({ frontmatter: w }, idx) => (
                                <li
                                    key={w.slug}
                                    className="flex items-baseline justify-between gap-4 px-4 py-3"
                                >
                                    <div className="min-w-0">
                                        <Link
                                            href={`/open-works/${w.slug}`}
                                            className="font-mono text-sm font-bold text-[var(--cat-ink)] hover:text-[var(--cat-crimson)] hover:underline"
                                        >
                                            <span className="mr-2 text-[0.68rem] text-[var(--cat-crimson)]">
                                                OS-0{idx + 1}
                                            </span>
                                            {w.name}
                                        </Link>
                                        <p className="mt-0.5 truncate font-editorial text-xs text-[var(--cat-ink-soft)]">
                                            {w.summary}
                                        </p>
                                    </div>
                                    <span className="shrink-0 font-mono text-[0.64rem] uppercase text-[var(--cat-ink-muted)]">
                                        {w.license}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="space-y-4 lg:col-span-5">
                        <div className="flex items-end justify-between border-b-2 border-[var(--cat-rule)] pb-2">
                            <h2 className="catalog-woodtype text-xl text-[var(--cat-ink)]">
                                Dept. III · Field Almanac
                            </h2>
                            <Link
                                href="/field-notes"
                                className="font-mono text-[0.68rem] font-bold uppercase text-[var(--cat-crimson)] hover:underline"
                            >
                                All Notes →
                            </Link>
                        </div>
                        <ul className="divide-y divide-[var(--cat-rule)]/35 border-2 border-[var(--cat-rule)] bg-[var(--cat-page)]">
                            {articles.map(({ frontmatter: a, readingTimeMinutes }) => (
                                <li key={a.slug} className="px-4 py-3">
                                    <Link
                                        href={`/field-notes/${a.slug}`}
                                        className="group flex items-start justify-between gap-3"
                                    >
                                        <div>
                                            <div className="font-editorial text-base font-bold leading-snug text-[var(--cat-ink)] group-hover:text-[var(--cat-crimson)]">
                                                {a.title}
                                            </div>
                                            <div className="mt-0.5 font-mono text-[0.64rem] uppercase text-[var(--cat-ink-muted)]">
                                                {a.publishedAt} · {readingTimeMinutes} min read
                                            </div>
                                        </div>
                                        <ArrowRight
                                            className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--cat-crimson)]"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Department IV — Live Working Demonstrator */}
                {experiments[0] ? (
                    <section className="space-y-4">
                        <div className="flex items-end justify-between border-b-2 border-[var(--cat-rule)] pb-2">
                            <h2 className="catalog-woodtype text-xl text-[var(--cat-ink)]">
                                Fig. IV · Live Rust &amp; WebAssembly Demonstrator
                            </h2>
                            <Link
                                href="/lab"
                                className="font-mono text-[0.68rem] font-bold uppercase text-[var(--cat-crimson)] hover:underline"
                            >
                                Open Lab →
                            </Link>
                        </div>
                        <ShotDispersionExplorer compact />
                    </section>
                ) : null}

                {/* Department V — Compact Scissor-Cut Mail-Order Blank */}
                <section id="sears-order-blank" className="catalog-coupon p-6">
                    <div className="flex items-center justify-between border-b border-dashed border-[var(--cat-rule)] pb-2.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[var(--cat-crimson)]">
                        <span className="inline-flex items-center gap-1.5">
                            <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                            Mail-Order Blank No. 26
                        </span>
                        <span className="text-[var(--cat-ink)]">Postage Prepaid · Send No Money</span>
                    </div>

                    <div className="mt-5 grid items-start gap-6 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-7">
                            {selectedProducts.length === 0 ? (
                                <p className="font-editorial text-sm italic text-[var(--cat-ink-soft)]">
                                    Clip any item in Department I to add it to your order blank.
                                </p>
                            ) : (
                                <ul className="divide-y divide-dashed divide-[var(--cat-rule)]/45 border-y border-[var(--cat-rule)] bg-[var(--cat-page)] font-mono text-xs">
                                    {selectedProducts.map(({ frontmatter: p }) => {
                                        const meta = CATALOG_COPY[p.accentTheme];
                                        return (
                                            <li
                                                key={p.slug}
                                                className="flex items-center justify-between px-3.5 py-2"
                                            >
                                                <span>
                                                    <strong className="text-[var(--cat-crimson)]">
                                                        {meta.lotNo}
                                                    </strong>{" "}
                                                    —{" "}
                                                    <strong className="text-[var(--cat-ink)]">
                                                        {p.name}
                                                    </strong>
                                                </span>
                                                <div className="flex items-center gap-3">
                                                    <span className="font-bold text-[var(--cat-pine)]">
                                                        $0.00
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleCrateItem(p.slug)}
                                                        className="text-[0.64rem] uppercase text-[var(--cat-crimson)] underline cursor-pointer"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}

                            <div className="flex flex-wrap gap-2">
                                {SHIPPING_METHODS.map((m) => (
                                    <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => {
                                            playDetentClick("dial");
                                            setShipping(m.id);
                                        }}
                                        aria-pressed={shipping === m.id}
                                        className={`border border-[var(--cat-rule)] px-3 py-1.5 font-mono text-[0.66rem] transition-colors cursor-pointer ${
                                            shipping === m.id
                                                ? "bg-[var(--cat-ink)] font-bold text-[var(--cat-bg)]"
                                                : "bg-[var(--cat-page)] text-[var(--cat-ink)] hover:bg-[var(--cat-bg)]"
                                        }`}
                                    >
                                        {m.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="border-2 border-[var(--cat-rule)] bg-[var(--cat-page)] p-4 space-y-3 lg:col-span-5">
                            <div className="flex items-baseline justify-between border-b border-[var(--cat-rule)] pb-2 font-mono text-xs">
                                <span className="uppercase text-[var(--cat-ink-soft)]">
                                    Total Due ({selectedProducts.length} items)
                                </span>
                                <span className="text-base font-bold text-[var(--cat-crimson)]">$0.00</span>
                            </div>

                            {stamped ? (
                                <div
                                    data-testid="catalog-order-stamped"
                                    className="catalog-rubber-stamp p-2 text-center font-mono text-[0.68rem] font-bold uppercase tracking-[0.12em]"
                                >
                                    ★ Paid in Full · Warranted Genuine ★
                                </div>
                            ) : null}

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    data-testid="catalog-stamp-order-btn"
                                    onClick={() => {
                                        playDetentClick("stamp");
                                        setStamped(true);
                                    }}
                                    className="catalog-price-ribbon flex min-h-[40px] flex-1 items-center justify-center gap-2 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.1em] cursor-pointer"
                                >
                                    <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                                    {stamped ? "Stamped" : "Stamp Order"}
                                </button>
                                <Link
                                    href="/contact"
                                    className="flex min-h-[40px] items-center justify-center border border-[var(--cat-rule)] bg-[var(--cat-inset)] px-3 font-mono text-[0.68rem] font-bold uppercase text-[var(--cat-ink)] hover:bg-[var(--cat-bg)]"
                                >
                                    Write →
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
