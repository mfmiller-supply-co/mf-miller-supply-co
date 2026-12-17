"use client";

import { StudioMark } from "@studio/ui";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import { useCallback, useState } from "react";
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    CatalogBookIcon,
    ChipCoreIcon,
    CloseIcon,
    CompassIcon,
    DiskVaultIcon,
    HistoryIcon,
    HomeIcon,
    KeyboardIcon,
    LabBeakerIcon,
    LandmarkIcon,
    MailIcon,
    MenuGridIcon,
    MoonIcon,
    OpenPartKeyIcon,
    OpenWorksCodeIcon,
    PackingSealIcon,
    ProductsStackIcon,
    SearchIcon,
    SunIcon,
} from "@/components/ui/icons";
import { Badge, Button, Kbd } from "@/components/ui/primitives";

const COLOR_SWATCHES = [
    {
        token: "--bg",
        tw: "bg-bg",
        dark: "#080a09",
        light: "#f2eee5",
        role: "Canvas background",
    },
    {
        token: "--surface",
        tw: "bg-surface",
        dark: "#0f1210",
        light: "#faf7f0",
        role: "Card & panel surface",
    },
    {
        token: "--surface-subtle",
        tw: "bg-surface-subtle",
        dark: "#151a17",
        light: "#e9e3d5",
        role: "Elevated control / inset",
    },
    {
        token: "--ink",
        tw: "text-ink",
        dark: "#ede9df",
        light: "#151815",
        role: "Primary ink & headings",
    },
    {
        token: "--ink-secondary",
        tw: "text-ink-secondary",
        dark: "#9fa39b",
        light: "#434942",
        role: "Body copy & descriptions",
    },
    {
        token: "--ink-muted",
        tw: "text-ink-muted",
        dark: "#6e736b",
        light: "#686d64",
        role: "Metadata & captions",
    },
    {
        token: "--accent",
        tw: "text-accent",
        dark: "#74a988",
        light: "#1d4d35",
        role: "Field Pine accent & links",
    },
    {
        token: "--accent-fill",
        tw: "bg-accent-fill",
        dark: "#1b4330",
        light: "#1b4630",
        role: "Primary CTA fill",
    },
    {
        token: "--copper",
        tw: "text-copper",
        dark: "#cf9754",
        light: "#9b6327",
        role: "Heritage Brass SKU & kicker",
    },
    {
        token: "--border",
        tw: "border-border",
        dark: "rgba(237,233,223,0.085)",
        light: "rgba(21,24,21,0.10)",
        role: "1px structural hairline",
    },
    {
        token: "--border-strong",
        tw: "border-border-strong",
        dark: "rgba(237,233,223,0.16)",
        light: "rgba(21,24,21,0.18)",
        role: "Interactive control border",
    },
    {
        token: "--focus-ring",
        tw: "outline-accent",
        dark: "#74a988",
        light: "#1d4d35",
        role: "2px solid :focus-visible",
    },
] as const;

const STUDIO_LOGO_ASSETS = [
    {
        id: "mfm-mark-dark",
        label: "Maker's Mark — Dark Surface",
        note: "Ivory stroke + Heritage Brass dot on transparent",
        svg: "/brand/assets/mfm-mark-dark.svg",
        png: "/brand/assets/mfm-mark-dark-1024.png",
        stage: "dark" as const,
        wide: false,
    },
    {
        id: "mfm-mark-light",
        label: "Maker's Mark — Light Surface",
        note: "Charcoal stroke + Aged Bronze dot on transparent",
        svg: "/brand/assets/mfm-mark-light.svg",
        png: "/brand/assets/mfm-mark-light-1024.png",
        stage: "light" as const,
        wide: false,
    },
    {
        id: "mfm-mark-pine",
        label: "Maker's Mark — Field Pine",
        note: "Field Pine frame + Brass registration dot",
        svg: "/brand/assets/mfm-mark-pine.svg",
        png: null,
        stage: "dark" as const,
        wide: false,
    },
    {
        id: "mfm-stamp-paper",
        label: "Archival Paper Stamp / Favicon",
        note: "Full square badge on #F2EEE5 archival paper",
        svg: "/brand/assets/mfm-stamp-paper.svg",
        png: "/brand/assets/mfm-stamp-paper-1024.png",
        stage: "dark" as const,
        wide: false,
    },
    {
        id: "mfm-lockup-dark",
        label: "Horizontal Lockup — Dark Surface",
        note: "340×48 vector lockup for dark headers & slides",
        svg: "/brand/assets/mfm-lockup-dark.svg",
        png: null,
        stage: "dark" as const,
        wide: true,
    },
    {
        id: "mfm-lockup-light",
        label: "Horizontal Lockup — Light Surface",
        note: "340×48 vector lockup for light headers & print",
        svg: "/brand/assets/mfm-lockup-light.svg",
        png: null,
        stage: "light" as const,
        wide: true,
    },
] as const;

const PRODUCT_MARKS = [
    {
        sku: "MFM-001",
        name: "Homeberry",
        palette: "Rosewood · Dark #d86e8f / Light #b81d4c",
        svg: "/brand/assets/homeberry-symbol.svg",
        png: "/brand/assets/homeberry-symbol-512.png",
    },
    {
        sku: "MFM-002",
        name: "Dispersion",
        palette: "Field Pine · Dark #74a988 / Light #1d4d35",
        svg: "/brand/assets/dispersion-symbol.svg",
        png: "/brand/assets/dispersion-symbol-512.png",
    },
    {
        sku: "MFM-003",
        name: "Sentinel",
        palette: "Heritage Brass · Dark #cf9754 / Light #3c3836",
        svg: "/brand/assets/sentinel-symbol.svg",
        png: "/brand/assets/sentinel-symbol-512.png",
    },
] as const;

const OPTICAL_ICONS = [
    { name: "HomeIcon", Icon: HomeIcon },
    { name: "ProductsStackIcon", Icon: ProductsStackIcon },
    { name: "OpenWorksCodeIcon", Icon: OpenWorksCodeIcon },
    { name: "LabBeakerIcon", Icon: LabBeakerIcon },
    { name: "CatalogBookIcon", Icon: CatalogBookIcon },
    { name: "SearchIcon", Icon: SearchIcon },
    { name: "SunIcon", Icon: SunIcon },
    { name: "MoonIcon", Icon: MoonIcon },
    { name: "KeyboardIcon", Icon: KeyboardIcon },
    { name: "DiskVaultIcon", Icon: DiskVaultIcon },
    { name: "ChipCoreIcon", Icon: ChipCoreIcon },
    { name: "OpenPartKeyIcon", Icon: OpenPartKeyIcon },
    { name: "PackingSealIcon", Icon: PackingSealIcon },
    { name: "MenuGridIcon", Icon: MenuGridIcon },
    { name: "CompassIcon", Icon: CompassIcon },
    { name: "LandmarkIcon", Icon: LandmarkIcon },
    { name: "HistoryIcon", Icon: HistoryIcon },
    { name: "MailIcon", Icon: MailIcon },
    { name: "ArrowRightIcon", Icon: ArrowRightIcon },
    { name: "ArrowUpRightIcon", Icon: ArrowUpRightIcon },
    { name: "CloseIcon", Icon: CloseIcon },
] as const;

const AGENT_CURL =
    "curl -fsSL https://mfmillersupplyco.com/brand.txt && curl -fsSL https://mfmillersupplyco.com/brand/tokens.json";

export function BrandKitchenSink() {
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const copyText = useCallback((key: string, value: string) => {
        if (typeof navigator !== "undefined" && navigator.clipboard) {
            void navigator.clipboard.writeText(value);
        }
        setCopiedKey(key);
        window.setTimeout(() => {
            setCopiedKey((curr) => (curr === key ? null : curr));
        }, 1600);
    }, []);

    return (
        <div className="space-y-14">
            {/* 00 — Agent & Builder Quick-Grab Bar */}
            <section
                aria-labelledby="brand-agent-grab-heading"
                className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4"
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h2 id="brand-agent-grab-heading" className="section-kicker">
                            Machine-Readable Endpoints
                        </h2>
                        <p className="text-sm text-ink-secondary">
                            Authorized agents and builders can pull the plain-text guide, structured JSON
                            tokens, and vector marks directly without guessing.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button asChild variant="primary" size="sm">
                            <a href="/brand.txt" target="_blank" rel="noopener noreferrer">
                                brand.txt
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        </Button>
                        <Button asChild variant="secondary" size="sm">
                            <a href="/brand/tokens.json" target="_blank" rel="noopener noreferrer">
                                tokens.json
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        </Button>
                        <Button asChild variant="subtle" size="sm">
                            <a href="/preferences.txt" target="_blank" rel="noopener noreferrer">
                                preferences.txt
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        </Button>
                    </div>
                </div>

                <div className="flex flex-col gap-2 rounded-lg border border-border bg-bg p-3 sm:flex-row sm:items-center sm:justify-between">
                    <code className="overflow-x-auto font-mono text-xs text-ink-secondary">{AGENT_CURL}</code>
                    <button
                        type="button"
                        onClick={() => copyText("agent-curl", AGENT_CURL)}
                        className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-border bg-surface px-3 font-mono text-xs text-ink hover:border-border-strong cursor-pointer sm:min-h-0 sm:h-8"
                    >
                        {copiedKey === "agent-curl" ? (
                            <>
                                <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                Copied
                            </>
                        ) : (
                            <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                Copy curl
                            </>
                        )}
                    </button>
                </div>
            </section>

            {/* 01 — Logos, Lockups & Child Product Marks */}
            <section aria-labelledby="brand-logos-heading" className="space-y-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 id="brand-logos-heading" className="section-kicker">
                            01 // Logos &amp; Marks
                        </h2>
                        <p className="mt-1 text-sm text-ink-secondary">
                            32×32 geometric stamp mark and horizontal lockups. Maintain at least 0.25× mark
                            width clearspace; never stretch or recolor outside studio tokens.
                        </p>
                    </div>
                    <span className="font-mono text-xs text-ink-muted">SVG + 1024px / 512px PNG</span>
                </div>

                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {STUDIO_LOGO_ASSETS.map((asset) => {
                        const absoluteSvg = `https://mfmillersupplyco.com${asset.svg}`;
                        return (
                            <article
                                key={asset.id}
                                className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface"
                            >
                                <div
                                    data-theme={asset.stage}
                                    className="flex min-h-[156px] items-center justify-center bg-bg p-6"
                                >
                                    <img
                                        src={asset.svg}
                                        alt={asset.label}
                                        width={asset.wide ? 280 : 72}
                                        height={asset.wide ? 40 : 72}
                                        className={asset.wide ? "h-auto w-full max-w-[260px]" : "h-16 w-16"}
                                    />
                                </div>
                                <div className="flex flex-1 flex-col justify-between gap-4 border-t border-border p-4">
                                    <div>
                                        <h3 className="text-sm font-medium text-ink">{asset.label}</h3>
                                        <p className="mt-0.5 text-xs text-ink-muted">{asset.note}</p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                                        <a
                                            href={asset.svg}
                                            download
                                            className="inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-surface-subtle px-2.5 text-ink hover:border-border-strong sm:min-h-0 sm:h-7"
                                        >
                                            <Download className="h-3 w-3" aria-hidden="true" />
                                            SVG
                                        </a>
                                        {asset.png ? (
                                            <a
                                                href={asset.png}
                                                download
                                                className="inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-surface-subtle px-2.5 text-ink hover:border-border-strong sm:min-h-0 sm:h-7"
                                            >
                                                <Download className="h-3 w-3" aria-hidden="true" />
                                                PNG 1024
                                            </a>
                                        ) : null}
                                        <button
                                            type="button"
                                            onClick={() => copyText(asset.id, absoluteSvg)}
                                            className="inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-sm)] border border-border px-2.5 text-ink-secondary hover:border-border-strong hover:text-ink cursor-pointer sm:min-h-0 sm:h-7"
                                        >
                                            {copiedKey === asset.id ? (
                                                <>
                                                    <Check
                                                        className="h-3 w-3 text-accent"
                                                        aria-hidden="true"
                                                    />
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

                <div className="heritage-bento grid gap-px overflow-hidden rounded-2xl md:grid-cols-3">
                    {PRODUCT_MARKS.map((prod) => (
                        <div key={prod.sku} className="heritage-cell flex items-center gap-4 p-5">
                            <img
                                src={prod.svg}
                                alt={`${prod.name} symbol`}
                                width={48}
                                height={48}
                                className="h-12 w-12 shrink-0 rounded-lg border border-border bg-bg p-1"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-[0.68rem] text-copper">{prod.sku}</span>
                                    <span className="text-sm font-medium text-ink">{prod.name}</span>
                                </div>
                                <p className="truncate font-mono text-[0.68rem] text-ink-muted">
                                    {prod.palette}
                                </p>
                                <div className="flex flex-wrap gap-3 pt-1 font-mono text-xs">
                                    <a href={prod.svg} download className="text-accent hover:underline">
                                        SVG ↓
                                    </a>
                                    <a href={prod.png} download className="text-ink-secondary hover:text-ink">
                                        PNG 512 ↓
                                    </a>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 02 — Semantic Color Palette */}
            <section aria-labelledby="brand-colors-heading" className="space-y-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 id="brand-colors-heading" className="section-kicker">
                            02 // Semantic Color Tokens
                        </h2>
                        <p className="mt-1 text-sm text-ink-secondary">
                            Swatches reflect your active Light/Dark theme live. Click any swatch to copy its
                            CSS custom property. Never hardcode brand hex values in React JSX.
                        </p>
                    </div>
                    <span className="font-mono text-xs text-ink-muted">WCAG 2.2 AA · Dual Theme Parity</span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {COLOR_SWATCHES.map((swatch) => {
                        const copyVal = `var(${swatch.token})`;
                        const copied = copiedKey === swatch.token;
                        return (
                            <button
                                key={swatch.token}
                                type="button"
                                onClick={() => copyText(swatch.token, copyVal)}
                                className="group flex items-center gap-3.5 rounded-xl border border-border bg-surface p-3.5 text-left transition-colors hover:border-border-strong cursor-pointer"
                            >
                                <span
                                    aria-hidden="true"
                                    className="h-12 w-12 shrink-0 rounded-lg border border-border-strong shadow-[var(--shadow-subtle)]"
                                    style={{ backgroundColor: `var(${swatch.token})` }}
                                />
                                <div className="min-w-0 flex-1 space-y-0.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-xs font-medium text-ink">
                                            {swatch.token}
                                        </span>
                                        <span className="font-mono text-[0.65rem] text-accent">
                                            {copied ? "Copied" : swatch.tw}
                                        </span>
                                    </div>
                                    <p className="truncate text-xs text-ink-secondary">{swatch.role}</p>
                                    <p className="truncate font-mono text-[0.65rem] text-ink-muted tabular-nums">
                                        D: {swatch.dark} · L: {swatch.light}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* 03 — Typography & Scale */}
            <section aria-labelledby="brand-type-heading" className="space-y-6">
                <h2 id="brand-type-heading" className="section-kicker">
                    03 // Typography &amp; Measure
                </h2>

                <div className="heritage-bento divide-y divide-border overflow-hidden rounded-2xl">
                    <div className="heritage-cell grid gap-4 p-6 lg:grid-cols-12">
                        <div className="font-mono text-xs text-ink-muted lg:col-span-4 space-y-1">
                            <div className="text-copper">DISPLAY SANS · .font-editorial</div>
                            <div>Geist Variable · tracking -0.032em</div>
                        </div>
                        <div className="lg:col-span-8">
                            <p className="font-editorial text-3xl font-semibold tracking-[-0.032em] text-ink sm:text-4xl leading-[1.06]">
                                Software for the things that matter.
                            </p>
                        </div>
                    </div>

                    <div className="heritage-cell grid gap-4 p-6 lg:grid-cols-12">
                        <div className="font-mono text-xs text-ink-muted lg:col-span-4 space-y-1">
                            <div className="text-copper">BODY PROSE · 66ch MEASURE</div>
                            <div>17px mobile / 16px md · lh 1.62</div>
                        </div>
                        <div className="lg:col-span-8">
                            <p className="max-w-[66ch] text-base leading-relaxed text-ink-secondary">
                                An independent software studio building thoughtful, enduring tools for
                                everyday life. Local-first storage, compiled Rust where computation matters,
                                zero third-party trackers, and calm, factual documentation.
                            </p>
                        </div>
                    </div>

                    <div className="heritage-cell grid gap-4 p-6 lg:grid-cols-12">
                        <div className="font-mono text-xs text-ink-muted lg:col-span-4 space-y-1">
                            <div className="text-copper">TECHNICAL MONO · .tabular-nums</div>
                            <div>Geist Mono Variable · Specs &amp; Kickers</div>
                        </div>
                        <div className="lg:col-span-8 space-y-2">
                            <div className="section-kicker">01 / Section Kicker Specimen</div>
                            <div className="font-mono text-sm text-ink tabular-nums">
                                MFM-003 · 1600×1000 · 32/32 BREAKERS · 0 TRACKERS · 98.4%
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 04 — Surfaces, Geometry & Component Kitchen Sink */}
            <section aria-labelledby="brand-components-heading" className="space-y-6">
                <h2 id="brand-components-heading" className="section-kicker">
                    04 // Component Kitchen Sink &amp; Surfaces
                </h2>

                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Buttons & Badges */}
                    <div className="glass-panel rounded-2xl p-6 space-y-6 lg:col-span-7">
                        <div className="space-y-3">
                            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                Buttons (Primary · Secondary · Subtle · Ghost)
                            </h3>
                            <div className="flex flex-wrap items-center gap-3">
                                <Button variant="primary" size="md">
                                    Primary Action
                                    <ArrowRightIcon className="h-3.5 w-3.5" />
                                </Button>
                                <Button variant="secondary" size="md">
                                    Secondary Panel
                                </Button>
                                <Button variant="subtle" size="md">
                                    Subtle Surface
                                </Button>
                                <Button variant="ghost" size="md">
                                    Ghost Link
                                </Button>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Button variant="primary" size="sm">
                                    Small CTA
                                </Button>
                                <Button variant="secondary" size="lg">
                                    Large CTA
                                </Button>
                                <Button variant="subtle" size="icon" aria-label="Search icon button sample">
                                    <SearchIcon className="h-4 w-4" />
                                </Button>
                                <Button variant="primary" size="sm" disabled>
                                    Disabled
                                </Button>
                            </div>
                        </div>

                        <div className="border-t border-border pt-5 space-y-3">
                            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                Badges (Neutral · Accent · Copper · Outline)
                            </h3>
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge tone="neutral">Apache-2.0</Badge>
                                <Badge tone="accent">Published</Badge>
                                <Badge tone="copper">MFM-003 · Lot 03</Badge>
                                <Badge tone="outline">Zero Trackers</Badge>
                            </div>
                        </div>

                        <div className="border-t border-border pt-5 space-y-3">
                            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                Sculpted Keyboard Keycaps (&lt;Kbd&gt; · Desktop Only For Interactive Hints)
                            </h3>
                            <div className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary">
                                <span className="inline-flex items-center gap-2">
                                    <Kbd>⌘K</Kbd>
                                    <span>Command Palette</span>
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <Kbd>⇧⌘L</Kbd>
                                    <span>Theme</span>
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <Kbd>⌥G</Kbd>
                                    <span>1897 Catalog</span>
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <Kbd size="sm">↑↓</Kbd>
                                    <Kbd size="sm">↵</Kbd>
                                    <Kbd size="sm">Esc</Kbd>
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Machined Radii, Surface Spec & Form Control */}
                    <div className="glass-panel rounded-2xl p-6 space-y-6 lg:col-span-5">
                        <div className="space-y-3">
                            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                Machined Radii Scale
                            </h3>
                            <div className="grid grid-cols-4 gap-2 text-center font-mono text-[0.68rem] text-ink-muted">
                                {(
                                    [
                                        ["xs", "4px", "rounded-[var(--radius-xs)]"],
                                        ["sm", "6px", "rounded-[var(--radius-sm)]"],
                                        ["md", "10px", "rounded-[var(--radius-md)]"],
                                        ["lg", "12px", "rounded-[var(--radius-lg)]"],
                                    ] as const
                                ).map(([label, px, cls]) => (
                                    <div key={label} className="space-y-1.5">
                                        <div
                                            className={`mx-auto h-11 w-full border border-border-strong bg-surface-subtle ${cls}`}
                                        />
                                        <div className="text-ink">{label}</div>
                                        <div>{px}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-border pt-5 space-y-3">
                            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                Form Control &amp; Focus Ring
                            </h3>
                            <label className="block space-y-1.5">
                                <span className="font-mono text-xs text-ink-secondary">
                                    Sample Input (Tab to verify focus)
                                </span>
                                <input
                                    type="text"
                                    readOnly
                                    value="hello@mfmillersupplyco.com"
                                    className="w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg px-3 py-2 font-mono text-sm text-ink focus:border-accent"
                                />
                            </label>
                        </div>

                        <div className="border-t border-border pt-5 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <StudioMark size={24} className="text-accent" />
                                <span className="font-mono text-xs text-ink-secondary">
                                    Compositor Safe · 0 static blur
                                </span>
                            </div>
                            <span className="font-mono text-[0.68rem] text-copper">1px HAIRLINE</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* 05 — Custom 20×20 Optical Icon Kit */}
            <section aria-labelledby="brand-icons-heading" className="space-y-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 id="brand-icons-heading" className="section-kicker">
                            05 // Custom 20×20 Optical Icon Kit
                        </h2>
                        <p className="mt-1 text-sm text-ink-secondary">
                            Hand-tuned 1.5px stroke SVG kit in{" "}
                            <code className="font-mono text-xs text-ink">components/ui/icons.tsx</code>. Click
                            any icon to copy its component name.
                        </p>
                    </div>
                    <span className="font-mono text-xs text-ink-muted">
                        {OPTICAL_ICONS.length} studio icons
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
                    {OPTICAL_ICONS.map(({ name, Icon }) => {
                        const copied = copiedKey === name;
                        return (
                            <button
                                key={name}
                                type="button"
                                onClick={() => copyText(name, name)}
                                className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-border bg-surface p-3.5 text-center transition-colors hover:border-border-strong hover:text-accent cursor-pointer"
                            >
                                <Icon className="h-5 w-5 text-ink" />
                                <span className="w-full truncate font-mono text-[0.64rem] text-ink-muted">
                                    {copied ? "Copied!" : name}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
