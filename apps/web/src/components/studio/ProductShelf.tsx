"use client";

import type { ProductFrontmatter } from "@studio/contracts";
import { ArrowRight, ArrowUpRight, FlaskConical, PackageOpen } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { IsometricSoftwareBox } from "@/components/studio/IsometricPackages";
import { PRODUCT_PACKAGE_META } from "@/components/studio/package-meta";
import { ProductExhibit, ProductMark } from "@/components/studio/ProductExhibits";
import { Badge, Button } from "@/components/ui/primitives";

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
            {/* Top 3-Bay Outfitter Shelf — Isometric Packaged Editions */}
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
                                selected ? "bg-surface-subtle/60" : "hover:bg-surface-subtle/35"
                            }`}
                        >
                            {/* Active top hairline illumination */}
                            <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300 ${
                                    selected ? "opacity-100" : "opacity-0 group-hover:opacity-45"
                                }`}
                                style={{
                                    background: `linear-gradient(90deg, transparent, ${meta.glowPrimary}, transparent)`,
                                }}
                            />

                            {/* Interactive 3D Box Stage — click to inspect in tray below */}
                            <button
                                type="button"
                                aria-pressed={selected}
                                aria-controls={`shelf-dossier-${p.slug}`}
                                onClick={() => setSelectedSlug(p.slug)}
                                className="flex w-full flex-col text-left cursor-pointer"
                            >
                                {/* Catalog SKU Header */}
                                <div className="flex w-full items-center justify-between gap-2">
                                    <span className="font-mono text-[0.7rem] tracking-[0.14em] text-copper">
                                        {meta.sku}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider transition-colors ${
                                            selected
                                                ? "border-accent-border bg-accent-soft text-accent"
                                                : "border-border bg-bg/50 text-ink-muted"
                                        }`}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={`h-1.5 w-1.5 rounded-full ${
                                                selected ? "bg-accent" : "bg-ink-muted/60"
                                            }`}
                                        />
                                        {formatStatus(p.lifecycleStatus)}
                                    </span>
                                </div>

                                {/* Isometric 3D Exploded Software Box */}
                                <div className="my-3 w-full max-w-[240px] self-center sm:my-4">
                                    <IsometricSoftwareBox
                                        accentTheme={p.accentTheme}
                                        active={selected}
                                        compact
                                        showCallouts={false}
                                    />
                                </div>
                            </button>

                            {/* Shelf Rail Label */}
                            <div className="space-y-2 border-t border-border/80 pt-4">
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
                                        onClick={() => setSelectedSlug(p.slug)}
                                        className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[0.66rem] uppercase tracking-wider transition-colors cursor-pointer ${
                                            selected
                                                ? "border-accent-border bg-accent-soft text-accent"
                                                : "border-border text-ink-muted hover:border-border-strong hover:text-ink"
                                        }`}
                                    >
                                        {selected ? "Open" : "Inspect"}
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

            {/* Unboxed Live Inspection Tray (expands selected edition cleanly below shelf) */}
            <section
                key={activeProduct.slug}
                id={`shelf-dossier-${activeProduct.slug}`}
                aria-label={`${activeProduct.name} inspection dossier`}
                data-testid="shelf-active-dossier"
                className="heritage-cell studio-panel-enter mt-px p-5 sm:p-8"
            >
                <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
                    <div className="space-y-5 lg:col-span-5">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-1.5 rounded border border-copper-border bg-copper-soft px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-copper">
                                <PackageOpen className="h-3 w-3" aria-hidden="true" />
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

                        {/* Stamped Heritage Spec Strip */}
                        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
                            <div className="bg-bg/85 px-3 py-2.5">
                                <dt className="font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink-muted">
                                    Architecture
                                </dt>
                                <dd className="mt-0.5 font-mono text-xs text-ink">
                                    {activeMeta.storageSpec}
                                </dd>
                            </div>
                            <div className="bg-bg/85 px-3 py-2.5">
                                <dt className="font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink-muted">
                                    Platforms
                                </dt>
                                <dd className="mt-0.5 font-mono text-xs text-ink">
                                    {activeProduct.platforms.slice(0, 3).join(" · ")}
                                </dd>
                            </div>
                        </dl>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Button asChild variant="primary" size="md">
                                <Link href={`/products/${activeProduct.slug}`}>
                                    Open Full Dossier
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            </Button>

                            {activeProduct.website ? (
                                <Button asChild variant="secondary" size="md">
                                    <a href={activeProduct.website} target="_blank" rel="noopener noreferrer">
                                        {activeProduct.website.replace(/^https?:\/\//, "")}
                                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                </Button>
                            ) : null}

                            {activeProduct.relatedExperiments[0] ? (
                                <Link
                                    href={`/lab/${activeProduct.relatedExperiments[0]}`}
                                    className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-accent transition-colors hover:underline underline-offset-4 sm:min-h-0"
                                >
                                    <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                                    Open Live Lab →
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
