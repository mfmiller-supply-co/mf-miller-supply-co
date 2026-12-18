"use client";

import { Check, Copy, Download } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/icons";
import { Badge, BentoCell, BentoGrid, Button } from "@/components/ui/primitives";

export interface BoilerplateBlock {
    id: string;
    kicker: string;
    title: string;
    usageNote: string;
    copyTestId: string;
    text: string;
}

interface StudioAssetItem {
    id: string;
    label: string;
    note: string;
    surfaceLabel: string;
    stage: "dark" | "light";
    svg: string;
    png: string | null;
    pngLabel?: string;
    wide: boolean;
}

interface ProductAssetItem {
    id: string;
    sku: string;
    name: string;
    note: string;
    svg: string;
    png: string;
    href: string;
}

const STUDIO_LOGO_ASSETS: StudioAssetItem[] = [
    {
        id: "mfm-mark-dark",
        label: "Maker's Mark — Dark Surface",
        note: "Ivory linework with Heritage Brass registration dot on transparent background.",
        surfaceLabel: "Dark Surface",
        stage: "dark",
        svg: "/brand/assets/mfm-mark-dark.svg",
        png: "/brand/assets/mfm-mark-dark-1024.png",
        pngLabel: "PNG 1024",
        wide: false,
    },
    {
        id: "mfm-mark-light",
        label: "Maker's Mark — Light Surface",
        note: "Charcoal linework with Aged Bronze registration dot on transparent background.",
        surfaceLabel: "Light Surface",
        stage: "light",
        svg: "/brand/assets/mfm-mark-light.svg",
        png: "/brand/assets/mfm-mark-light-1024.png",
        pngLabel: "PNG 1024",
        wide: false,
    },
    {
        id: "mfm-mark-pine",
        label: "Maker's Mark — Field Pine",
        note: "Monochrome Field Pine studio stamp with Heritage Brass dot.",
        surfaceLabel: "Dark Surface",
        stage: "dark",
        svg: "/brand/assets/mfm-mark-pine.svg",
        png: null,
        wide: false,
    },
    {
        id: "mfm-stamp-paper",
        label: "Archival Paper Stamp",
        note: "Square archival paper badge sized for avatars, favicons, and press profiles.",
        surfaceLabel: "Dark Surface",
        stage: "dark",
        svg: "/brand/assets/mfm-stamp-paper.svg",
        png: "/brand/assets/mfm-stamp-paper-1024.png",
        pngLabel: "PNG 1024",
        wide: false,
    },
    {
        id: "mfm-lockup-dark",
        label: "Horizontal Lockup — Dark Surface",
        note: "Vector wordmark and stamp lockup for dark articles, decks, and headers.",
        surfaceLabel: "Dark Surface",
        stage: "dark",
        svg: "/brand/assets/mfm-lockup-dark.svg",
        png: null,
        wide: true,
    },
    {
        id: "mfm-lockup-light",
        label: "Horizontal Lockup — Light Surface",
        note: "Vector wordmark and stamp lockup for light editorial pages and print.",
        surfaceLabel: "Light Surface",
        stage: "light",
        svg: "/brand/assets/mfm-lockup-light.svg",
        png: null,
        wide: true,
    },
];

const PRODUCT_MARK_ASSETS: ProductAssetItem[] = [
    {
        id: "homeberry-symbol",
        sku: "MFM-001",
        name: "Homeberry",
        note: "Rosewood studio emblem for private family workspace coverage.",
        svg: "/brand/assets/homeberry-symbol.svg",
        png: "/brand/assets/homeberry-symbol-512.png",
        href: "/products/homeberry",
    },
    {
        id: "dispersion-symbol",
        sku: "MFM-002",
        name: "Dispersion",
        note: "Field Pine target mark for probability-first golf companion coverage.",
        svg: "/brand/assets/dispersion-symbol.svg",
        png: "/brand/assets/dispersion-symbol-512.png",
        href: "/products/dispersion",
    },
    {
        id: "sentinel-symbol",
        sku: "MFM-003",
        name: "Sentinel",
        note: "Heritage Brass emblem for self-hosted household infrastructure coverage.",
        svg: "/brand/assets/sentinel-symbol.svg",
        png: "/brand/assets/sentinel-symbol-512.png",
        href: "/products/sentinel",
    },
];

function useCopyState() {
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const copy = useCallback((key: string, text: string) => {
        if (typeof navigator !== "undefined" && navigator.clipboard) {
            void navigator.clipboard.writeText(text).catch(() => undefined);
        }
        setCopiedKey(key);
        window.setTimeout(() => {
            setCopiedKey((current) => (current === key ? null : current));
        }, 1800);
    }, []);

    return { copiedKey, copy };
}

function countWords(text: string): number {
    return text.trim().split(/\s+/).filter(Boolean).length;
}

export function PressCopyBlocks({ blocks }: { blocks: BoilerplateBlock[] }) {
    const { copiedKey, copy } = useCopyState();

    return (
        <BentoGrid className="md:grid-cols-12 shadow-[var(--shadow-glass)]">
            {blocks.map((block, index) => {
                const words = countWords(block.text);
                const isCopied = copiedKey === block.id;
                const spanClass = index === 1 ? "md:col-span-12" : "md:col-span-6";

                return (
                    <BentoCell
                        key={block.id}
                        className={`flex flex-col justify-between gap-5 p-6 sm:p-8 ${spanClass}`}
                    >
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                    {block.kicker}
                                </span>
                                <span className="font-mono text-[0.68rem] text-ink-muted tabular-nums">
                                    {words} words · {block.text.length} chars
                                </span>
                            </div>
                            <h3 className="font-editorial text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
                                {block.title}
                            </h3>
                            <blockquote className="rounded-lg border border-border bg-bg p-4 text-sm leading-relaxed text-ink">
                                {block.text}
                            </blockquote>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                            <span className="font-mono text-xs text-ink-muted">{block.usageNote}</span>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                data-testid={block.copyTestId}
                                onClick={() => copy(block.id, block.text)}
                            >
                                {isCopied ? (
                                    <>
                                        <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                        Copied
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                        Copy Text
                                    </>
                                )}
                            </Button>
                        </div>
                    </BentoCell>
                );
            })}
        </BentoGrid>
    );
}

export function PressBrandAssets({ siteUrl }: { siteUrl: string }) {
    const { copiedKey, copy } = useCopyState();

    return (
        <div className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {STUDIO_LOGO_ASSETS.map((asset) => {
                    const absoluteSvg = `${siteUrl}${asset.svg}`;
                    const isCopied = copiedKey === asset.id;
                    return (
                        <article
                            key={asset.id}
                            data-testid={`press-asset-${asset.id}`}
                            className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface"
                        >
                            <div
                                data-theme={asset.stage}
                                className="relative flex min-h-[164px] items-center justify-center bg-bg p-6"
                            >
                                <span className="absolute right-3 top-3 rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ink-muted">
                                    {asset.surfaceLabel}
                                </span>
                                <img
                                    src={asset.svg}
                                    alt={asset.label}
                                    width={asset.wide ? 280 : 72}
                                    height={asset.wide ? 40 : 72}
                                    className={asset.wide ? "h-auto w-full max-w-[260px]" : "h-16 w-16"}
                                />
                            </div>
                            <div className="flex flex-1 flex-col justify-between gap-4 border-t border-border p-4 sm:p-5">
                                <div className="space-y-1">
                                    <h3 className="text-sm font-medium text-ink">{asset.label}</h3>
                                    <p className="text-xs leading-relaxed text-ink-secondary">{asset.note}</p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                                    <a
                                        href={asset.svg}
                                        download
                                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle px-2.5 text-ink transition-colors hover:border-border-strong sm:min-h-0 sm:h-7"
                                    >
                                        <Download className="h-3 w-3" aria-hidden="true" />
                                        SVG
                                    </a>
                                    {asset.png ? (
                                        <a
                                            href={asset.png}
                                            download
                                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle px-2.5 text-ink transition-colors hover:border-border-strong sm:min-h-0 sm:h-7"
                                        >
                                            <Download className="h-3 w-3" aria-hidden="true" />
                                            {asset.pngLabel ?? "PNG"}
                                        </a>
                                    ) : null}
                                    <button
                                        type="button"
                                        onClick={() => copy(asset.id, absoluteSvg)}
                                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-border px-2.5 text-ink-secondary transition-colors hover:border-border-strong hover:text-ink cursor-pointer sm:min-h-0 sm:h-7"
                                    >
                                        {isCopied ? (
                                            <>
                                                <Check className="h-3 w-3 text-accent" aria-hidden="true" />
                                                Copied
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-3 w-3" aria-hidden="true" />
                                                URL
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>

            <div className="grid gap-5 md:grid-cols-3">
                {PRODUCT_MARK_ASSETS.map((prod) => (
                    <article
                        key={prod.id}
                        data-testid={`press-asset-${prod.id}`}
                        className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface"
                    >
                        <div className="grid grid-cols-2 divide-x divide-border">
                            <div
                                data-theme="dark"
                                className="flex flex-col items-center justify-center gap-2 bg-bg px-4 py-6"
                            >
                                <img
                                    src={prod.svg}
                                    alt={`${prod.name} symbol on dark surface`}
                                    width={48}
                                    height={48}
                                    className="h-12 w-12"
                                />
                                <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink-muted">
                                    Dark
                                </span>
                            </div>
                            <div
                                data-theme="light"
                                className="flex flex-col items-center justify-center gap-2 bg-bg px-4 py-6"
                            >
                                <img
                                    src={prod.svg}
                                    alt={`${prod.name} symbol on light surface`}
                                    width={48}
                                    height={48}
                                    className="h-12 w-12"
                                />
                                <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink-muted">
                                    Light
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between gap-4 border-t border-border p-4 sm:p-5">
                            <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-medium text-ink">{prod.name}</h3>
                                    <Badge tone="copper">{prod.sku}</Badge>
                                </div>
                                <p className="text-xs leading-relaxed text-ink-secondary">{prod.note}</p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 font-mono text-xs">
                                <div className="flex flex-wrap items-center gap-2">
                                    <a
                                        href={prod.svg}
                                        download
                                        className="inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-surface-subtle px-2.5 text-ink transition-colors hover:border-border-strong sm:min-h-0 sm:h-7"
                                    >
                                        <Download className="h-3 w-3" aria-hidden="true" />
                                        SVG
                                    </a>
                                    <a
                                        href={prod.png}
                                        download
                                        className="inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-surface-subtle px-2.5 text-ink transition-colors hover:border-border-strong sm:min-h-0 sm:h-7"
                                    >
                                        <Download className="h-3 w-3" aria-hidden="true" />
                                        PNG 512
                                    </a>
                                </div>
                                <Link
                                    href={prod.href}
                                    className="text-accent underline decoration-border-strong underline-offset-4 hover:decoration-accent"
                                >
                                    Dossier →
                                </Link>
                            </div>
                        </div>
                    </article>
                ))}
            </div>

            <div className="glass-panel flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="space-y-1">
                    <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                        MARK USAGE &amp; FULL DESIGN SYSTEM
                    </p>
                    <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
                        All marks follow a 32×32 geometric stamp grid. Keep at least 0.25× mark width of
                        clearspace on every side, and do not stretch, skew, add drop shadows, or recolor
                        outside official studio tokens.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <Button asChild variant="primary" size="sm">
                        <Link href="/brand" data-testid="press-brand-guide-link">
                            Full Brand System
                            <ArrowRightIcon className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                    <Button asChild variant="secondary" size="sm">
                        <a href="/brand/tokens.json" target="_blank" rel="noopener noreferrer">
                            tokens.json
                            <ArrowUpRightIcon className="h-3.5 w-3.5" />
                        </a>
                    </Button>
                    <Button asChild variant="subtle" size="sm">
                        <a href="/brand.txt" target="_blank" rel="noopener noreferrer">
                            brand.txt
                            <ArrowUpRightIcon className="h-3.5 w-3.5" />
                        </a>
                    </Button>
                </div>
            </div>
        </div>
    );
}

export function CopyEmailButton({ email }: { email: string }) {
    const { copiedKey, copy } = useCopyState();
    const isCopied = copiedKey === "press-email";

    return (
        <Button
            type="button"
            variant="subtle"
            size="md"
            data-testid="press-copy-email-btn"
            onClick={() => copy("press-email", email)}
        >
            {isCopied ? (
                <>
                    <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                    Copied Email
                </>
            ) : (
                <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy Email
                </>
            )}
        </Button>
    );
}
