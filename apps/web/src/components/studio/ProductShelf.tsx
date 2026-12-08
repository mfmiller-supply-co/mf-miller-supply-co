"use client";

import type { ProductFrontmatter } from "@studio/contracts";
import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PRODUCT_PACKAGE_META } from "@/components/studio/package-meta";
import { ProductArtifact } from "@/components/studio/ProductArtifact";
import { ProductExhibit, ProductMark } from "@/components/studio/ProductExhibits";
import { ProductQrPlate } from "@/components/studio/QrCode";
import { ArrowRightIcon, ArrowUpRightIcon, LabBeakerIcon, ProductsStackIcon } from "@/components/ui/icons";
import { Badge, Button } from "@/components/ui/primitives";
import { playDetentClick } from "@/lib/detent-audio";

function formatStatus(status: ProductFrontmatter["lifecycleStatus"]): string {
    switch (status) {
        case "private-beta":
            return "Private Beta";
        case "active-development":
            return "Active Dev";
        case "personal-infrastructure":
            return "Personal Infra";
        case "open-specification":
            return "Open Spec";
        case "published":
            return "Published";
        case "archived":
            return "Archived";
        default:
            return status;
    }
}

export function ProductShelf({ products }: { products: Array<{ frontmatter: ProductFrontmatter }> }) {
    const [selectedSlug, setSelectedSlug] = useState<string>(products[0]?.frontmatter.slug ?? "homeberry");

    const activeDoc = products.find((doc) => doc.frontmatter.slug === selectedSlug) ?? products[0];

    if (!activeDoc) {
        return null;
    }

    const activeProduct = activeDoc.frontmatter;
    const activeMeta = PRODUCT_PACKAGE_META[activeProduct.accentTheme];

    return (
        <div
            data-testid="product-outfitter-shelf"
            className="heritage-bento overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]"
        >
            {/* Top 3-Bay Physical Outfitter Shelf */}
            <div aria-label="Packaged software editions" className="grid gap-px md:grid-cols-3">
                {products.map((doc) => {
                    const p = doc.frontmatter;
                    const meta = PRODUCT_PACKAGE_META[p.accentTheme];
                    const selected = p.slug === activeProduct.slug;

                    return (
                        <div
                            key={p.slug}
                            id={`shelf-tab-${p.slug}`}
                            data-testid={`shelf-box-${p.slug}`}
                            className={`heritage-cell group flex flex-col justify-between p-5 transition-colors duration-200 sm:p-6 ${
                                selected ? "bg-surface-subtle/55" : "hover:bg-surface-subtle/30"
                            }`}
                        >
                            {/* Subtle active brass/pine shelf indicator hairline */}
                            <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300 ${
                                    selected ? "opacity-100" : "opacity-0 group-hover:opacity-40"
                                }`}
                                style={{
                                    background: `linear-gradient(90deg, transparent, ${meta.accentHex}, transparent)`,
                                }}
                            />

                            {/* Interactive Physical Box Display — click to pull off shelf & inspect */}
                            <button
                                type="button"
                                aria-pressed={selected}
                                aria-controls={`shelf-dossier-${p.slug}`}
                                onClick={() => {
                                    setSelectedSlug(p.slug);
                                    playDetentClick("switch");
                                }}
                                className="flex w-full flex-col text-left cursor-pointer"
                            >
                                <div className="flex w-full items-center justify-between gap-2">
                                    <span className="font-mono text-[0.7rem] tracking-[0.14em] text-copper">
                                        {meta.sku} · {meta.lot}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider transition-colors ${
                                            selected
                                                ? "border-accent-border bg-accent-soft text-accent"
                                                : "border-border bg-bg/50 text-ink-muted"
                                        }`}
                                    >
                                        {formatStatus(p.lifecycleStatus)}
                                    </span>
                                </div>

                                <div className="relative my-3 flex w-full flex-col items-center sm:my-4">
                                    <ProductArtifact
                                        accentTheme={p.accentTheme}
                                        website={p.website}
                                        active={selected}
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="shelf-ledge -mt-1 h-2.5 w-full rounded-sm border-t border-border/80"
                                    />
                                </div>
                            </button>

                            {/* Printed Shelf Tag */}
                            <div className="space-y-2 pt-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <ProductMark accentTheme={p.accentTheme} size={22} />
                                        <Link
                                            href={`/products/${p.slug}`}
                                            className="truncate font-editorial text-xl font-semibold tracking-[-0.025em] text-ink transition-colors hover:text-accent"
                                        >
                                            {p.name}
                                        </Link>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedSlug(p.slug);
                                            playDetentClick("switch");
                                        }}
                                        className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[0.66rem] uppercase tracking-wider transition-colors cursor-pointer ${
                                            selected
                                                ? "border-accent-border bg-accent-soft text-accent"
                                                : "border-border text-ink-muted hover:border-border-strong hover:text-ink"
                                        }`}
                                    >
                                        {selected ? "Unboxed" : "Inspect"}
                                    </button>
                                </div>
                                <p className="line-clamp-2 text-sm leading-snug text-ink-secondary">
                                    {p.tagline}
                                </p>
                                <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[0.66rem] uppercase tracking-[0.1em] text-ink-muted">
                                    <span>{meta.storageSpec}</span>
                                    <span>{meta.platformShort}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Unboxed Counter & Packing Slip (smoothly expands selected software carton) */}
            <section
                key={activeProduct.slug}
                id={`shelf-dossier-${activeProduct.slug}`}
                aria-label={`${activeProduct.name} inspection dossier`}
                data-testid="shelf-active-dossier"
                className="heritage-cell studio-panel-enter mt-px p-5 sm:p-8"
            >
                <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
                    <div className="min-w-0 space-y-5 lg:col-span-5">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-1.5 rounded border border-copper-border bg-copper-soft px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-copper">
                                <ProductsStackIcon className="h-3.5 w-3.5" />
                                {activeMeta.sku} · {activeMeta.edition}
                            </span>
                            <Badge tone="accent">{formatStatus(activeProduct.lifecycleStatus)}</Badge>
                        </div>

                        <div>
                            <h3 className="font-editorial text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-[2.2rem] leading-tight">
                                <Link
                                    href={`/products/${activeProduct.slug}`}
                                    className="transition-colors hover:text-accent"
                                >
                                    {activeProduct.name}
                                </Link>
                            </h3>
                            <p className="mt-1.5 text-base font-medium text-ink-secondary">
                                {activeProduct.tagline}
                            </p>
                        </div>

                        <p className="text-base leading-relaxed text-ink-secondary sm:text-[0.95rem]">
                            {activeProduct.description}
                        </p>

                        {/* Printed Packing List — "In the Box" */}
                        <div className="rounded-lg border border-border bg-bg/75 p-4 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-2 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-ink-muted">
                                <span>In The Box</span>
                                <span className="text-copper">{activeMeta.platformShort}</span>
                            </div>
                            <ul className="space-y-1.5 text-xs text-ink-secondary">
                                {activeMeta.inTheBox.map((line) => (
                                    <li key={line} className="flex items-start gap-2">
                                        <Check
                                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                                            aria-hidden="true"
                                        />
                                        <span>{line}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Real Scannable & Clickable QR Plate (omitted when product has no marketing site) */}
                        {activeProduct.website ? (
                            <ProductQrPlate
                                url={activeProduct.website}
                                productName={activeProduct.name}
                                sku={activeMeta.sku}
                            />
                        ) : null}

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Button asChild variant="primary" size="md">
                                <Link href={`/products/${activeProduct.slug}`}>
                                    Open Full Dossier
                                    <ArrowRightIcon className="h-4 w-4" />
                                </Link>
                            </Button>

                            {activeProduct.relatedExperiments[0] ? (
                                <Link
                                    href={`/lab/${activeProduct.relatedExperiments[0]}`}
                                    className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-accent transition-colors hover:underline underline-offset-4 sm:min-h-0"
                                >
                                    <LabBeakerIcon className="h-4 w-4" />
                                    Open Live Lab →
                                </Link>
                            ) : !activeProduct.website && activeProduct.publicRepositories[0] ? (
                                <a
                                    href={activeProduct.publicRepositories[0].url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[44px] items-center gap-1 font-mono text-xs text-accent transition-colors hover:underline underline-offset-4 sm:min-h-0"
                                >
                                    View on GitHub
                                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                                </a>
                            ) : null}

                            {activeProduct.lifecycleStatus === "private-beta" ||
                            activeProduct.lifecycleStatus === "active-development" ? (
                                <Link
                                    href={`/contact?topic=${activeProduct.slug}&intent=beta`}
                                    className="inline-flex min-h-[44px] items-center gap-1 font-mono text-xs text-ink-secondary underline decoration-border-strong underline-offset-4 transition-colors hover:text-ink sm:min-h-0"
                                >
                                    Request Beta →
                                </Link>
                            ) : null}
                        </div>
                    </div>

                    <div className="min-w-0 lg:col-span-7">
                        <ProductExhibit accentTheme={activeProduct.accentTheme} />
                    </div>
                </div>
            </section>
        </div>
    );
}
