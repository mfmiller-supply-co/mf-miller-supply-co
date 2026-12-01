import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { PRODUCT_PACKAGE_META } from "@/components/studio/package-meta";
import { ProductExhibit, ProductMark } from "@/components/studio/ProductExhibits";
import { ProductShelf } from "@/components/studio/ProductShelf";
import { formatLifecycleLabel, getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Products",
    description: "Independent software built by M.F. Miller Supply Co.: Homeberry, Dispersion, and Sentinel.",
};

export default function ProductsPage() {
    const { products } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="01 / Products"
                title="Software built for everyday life."
                description="Each product keeps its own name, domain, and commercial model. Select any hardware artifact on the shelf to inspect its live exhibit and scannable QR plate, or browse the complete specification ledger below."
                metaLabel="Catalog"
                metaValue="MFM-001 · MFM-002 · MFM-003"
            />

            <section aria-label="Interactive product shelf">
                <ProductShelf products={products} />
            </section>

            <section aria-labelledby="catalog-ledger-heading" className="border-t border-border pt-12">
                <div className="pb-4">
                    <h2 id="catalog-ledger-heading" className="section-kicker">
                        Complete Specification Ledger
                    </h2>
                </div>

                <div className="divide-y divide-border">
                    {products.map((doc) => {
                        const p = doc.frontmatter;
                        const meta = PRODUCT_PACKAGE_META[p.accentTheme];
                        return (
                            <article
                                key={p.slug}
                                className="grid gap-10 py-14 lg:grid-cols-12 lg:items-start"
                            >
                                <div className="space-y-4 lg:col-span-5">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <ProductMark accentTheme={p.accentTheme} size={30} />
                                        <span className="rounded border border-copper-border bg-copper-soft px-2 py-0.5 font-mono text-[0.7rem] tracking-wider text-copper">
                                            {meta.sku}
                                        </span>
                                        <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                            {formatLifecycleLabel(p.lifecycleStatus)}
                                        </span>
                                    </div>

                                    <div>
                                        <h2 className="font-editorial text-3xl font-normal text-ink">
                                            <Link href={`/products/${p.slug}`} className="hover:text-accent">
                                                {p.name}
                                            </Link>
                                        </h2>
                                        <p className="mt-1 font-editorial text-lg italic text-ink-secondary">
                                            {p.tagline}
                                        </p>
                                    </div>

                                    <p className="text-base leading-relaxed text-ink-secondary sm:text-sm">
                                        {p.description}
                                    </p>

                                    <p className="text-sm leading-relaxed text-ink-muted sm:text-xs">
                                        {p.lifecycleNote}
                                    </p>

                                    <p className="font-mono text-xs text-ink-muted">
                                        {p.platforms.join(" · ")}
                                    </p>

                                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-base sm:text-sm">
                                        <Link
                                            href={`/products/${p.slug}`}
                                            className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-ink underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent sm:min-h-0"
                                        >
                                            Read dossier
                                            <ArrowRight
                                                className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                        {p.website ? (
                                            <a
                                                href={p.website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex min-h-[44px] items-center gap-1 font-mono text-sm text-ink-muted hover:text-ink sm:min-h-0 sm:text-xs"
                                            >
                                                {p.website.replace(/^https?:\/\//, "")}
                                                <ArrowUpRight
                                                    className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        ) : p.publicRepositories[0] ? (
                                            <a
                                                href={p.publicRepositories[0].url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex min-h-[44px] items-center gap-1 font-mono text-sm text-ink-muted hover:text-ink sm:min-h-0 sm:text-xs"
                                            >
                                                {p.publicRepositories[0].url.replace(/^https?:\/\//, "")}
                                                <ArrowUpRight
                                                    className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        ) : null}
                                    </div>
                                </div>

                                <div className="space-y-5 lg:col-span-7">
                                    <ProductExhibit accentTheme={p.accentTheme} />
                                    <dl className="grid gap-6 border-t border-border pt-4 sm:grid-cols-2">
                                        {p.features.slice(0, 2).map((feat) => (
                                            <div key={feat.title}>
                                                <dt className="text-sm font-semibold text-ink sm:text-xs">
                                                    {feat.title}
                                                </dt>
                                                <dd className="mt-1 text-sm leading-relaxed text-ink-muted sm:text-xs">
                                                    {feat.summary}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
