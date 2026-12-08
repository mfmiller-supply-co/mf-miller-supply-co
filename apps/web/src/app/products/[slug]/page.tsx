import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCT_PACKAGE_META } from "@/components/studio/package-meta";
import { ProductArtifact } from "@/components/studio/ProductArtifact";
import { ProductExhibit, ProductMark } from "@/components/studio/ProductExhibits";
import { ProductVisualGallery } from "@/components/studio/ProductVisualGallery";
import { ProductQrPlate } from "@/components/studio/QrCode";
import {
    buildProductJsonLd,
    formatDateLong,
    formatLifecycleLabel,
    getStudioContent,
} from "@/lib/studio-data";

export function generateStaticParams() {
    const { products } = getStudioContent();
    return products.map((p) => ({ slug: p.frontmatter.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const { products } = getStudioContent();
    const doc = products.find((p) => p.frontmatter.slug === slug);
    if (!doc) {
        return { title: "Product Not Found" };
    }
    const ogImage = `/og/products-${doc.frontmatter.slug}.png`;
    return {
        title: doc.frontmatter.name,
        description: doc.frontmatter.description,
        openGraph: {
            type: "website",
            title: `${doc.frontmatter.name} — ${doc.frontmatter.tagline}`,
            description: doc.frontmatter.description,
            images: [
                {
                    url: ogImage,
                    width: 1200,
                    height: 630,
                    alt: `${doc.frontmatter.name} — ${doc.frontmatter.tagline}`,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: `${doc.frontmatter.name} — ${doc.frontmatter.tagline}`,
            description: doc.frontmatter.description,
            images: [ogImage],
        },
    };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const content = getStudioContent();
    const doc = content.products.find((p) => p.frontmatter.slug === slug);
    if (!doc) {
        notFound();
    }

    const p = doc.frontmatter;
    const pkgMeta = PRODUCT_PACKAGE_META[p.accentTheme];
    const relatedArticles = content.articles.filter((a) => p.relatedArticles.includes(a.frontmatter.slug));
    const relatedOpenWorks = content.openWorks.filter((w) => p.relatedOpenWorks.includes(w.frontmatter.slug));
    const relatedExperiments = content.experiments.filter((e) =>
        p.relatedExperiments.includes(e.frontmatter.slug),
    );
    const relatedReleases = content.releases.filter((r) => r.frontmatter.productSlug === p.slug);

    const jsonLd = buildProductJsonLd(p);

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

            <Link
                href="/products"
                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-ink sm:min-h-0"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Products
            </Link>

            <header className="mt-4 grid gap-8 border-b border-border pb-10 sm:mt-6 lg:grid-cols-12 lg:gap-10">
                <div className="min-w-0 space-y-4 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-3">
                        <ProductMark accentTheme={p.accentTheme} size={34} />
                        <span className="rounded border border-copper-border bg-copper-soft px-2 py-0.5 font-mono text-xs tracking-wider text-copper">
                            {pkgMeta.sku} · {pkgMeta.edition}
                        </span>
                        <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                            {formatLifecycleLabel(p.lifecycleStatus)} · Verified {p.lastVerifiedAt}
                        </span>
                    </div>

                    <h1 className="font-editorial text-4xl font-normal tracking-[-0.025em] text-ink sm:text-5xl">
                        {p.name}
                    </h1>
                    <p className="font-editorial text-xl italic text-ink-secondary">{p.tagline}</p>
                    <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">{p.description}</p>

                    <div className="flex flex-wrap items-center gap-5 pt-2 text-sm">
                        {p.website ? (
                            <a
                                href={p.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-medium text-ink underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent"
                            >
                                {p.website.replace(/^https?:\/\//, "")}
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        ) : p.publicRepositories[0] ? (
                            <a
                                href={p.publicRepositories[0].url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-medium text-ink underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent"
                            >
                                {p.publicRepositories[0].url.replace(/^https?:\/\//, "")}
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        ) : null}
                        {p.documentationUrl ? (
                            <a
                                href={p.documentationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted hover:text-ink"
                            >
                                {p.documentationUrl.includes("demo/README")
                                    ? "Local demo guide"
                                    : p.documentationUrl.includes("getting-started")
                                      ? "Self-hosting guide"
                                      : "How it works"}
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        ) : null}
                        {p.lifecycleStatus === "private-beta" ||
                        p.lifecycleStatus === "active-development" ? (
                            <Link
                                href={`/contact?topic=${p.slug}&intent=beta`}
                                data-testid="product-beta-link"
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-accent-border bg-accent-soft px-3.5 py-1.5 font-mono text-xs font-medium text-accent transition-colors hover:bg-accent-fill hover:text-accent-ink sm:min-h-0"
                            >
                                {p.lifecycleStatus === "private-beta"
                                    ? "Request Beta / TestFlight"
                                    : "Request Beta Access"}
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        ) : null}
                        {relatedExperiments.map((exp) => (
                            <Link
                                key={exp.frontmatter.slug}
                                href={`/lab/${exp.frontmatter.slug}`}
                                className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                            >
                                Open {exp.frontmatter.title}
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        ))}
                    </div>
                </div>

                <aside className="space-y-6 border-t border-border pt-5 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
                    <div className="heritage-cell group flex flex-col items-center gap-4 overflow-hidden rounded-xl border border-border px-4 pt-5 pb-4">
                        <ProductArtifact accentTheme={p.accentTheme} website={p.website} active />
                        {p.website ? (
                            <ProductQrPlate url={p.website} productName={p.name} sku={pkgMeta.sku} />
                        ) : null}
                    </div>
                    <dl className="divide-y divide-border text-sm">
                        <div className="py-3 first:pt-0">
                            <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Platforms</dt>
                            <dd className="mt-1 text-ink">{p.platforms.join(" · ")}</dd>
                        </div>
                        <div className="py-3">
                            <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Status</dt>
                            <dd className="mt-1 text-ink-secondary">{p.lifecycleNote}</dd>
                        </div>
                        <div className="py-3">
                            <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Licensing</dt>
                            <dd className="mt-1 text-ink-secondary">{p.licensing}</dd>
                        </div>
                        {p.publicRepositories.length > 0 ? (
                            <div className="py-3">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">
                                    Public Repositories
                                </dt>
                                <dd className="mt-1.5 flex flex-wrap gap-3">
                                    {p.publicRepositories.map((repo) => (
                                        <a
                                            key={repo.url}
                                            href={repo.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                                        >
                                            {repo.label}
                                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                        </a>
                                    ))}
                                </dd>
                            </div>
                        ) : null}
                    </dl>
                </aside>
            </header>

            <section className="grid gap-10 border-b border-border py-12 lg:grid-cols-12">
                <div className="lg:col-span-7">
                    <ProductExhibit accentTheme={p.accentTheme} />
                </div>
                <div className="space-y-6 lg:col-span-5">
                    <div>
                        <h2 className="section-kicker">Problem</h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                            {p.problemStatement}
                        </p>
                    </div>
                    <div className="border-t border-border pt-5">
                        <h2 className="section-kicker">Audience</h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{p.audience}</p>
                    </div>
                    <div className="border-t border-border pt-5">
                        <h2 className="section-kicker">Engineering</h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                            {p.engineeringSummary}
                        </p>
                    </div>
                    {p.assetSlots
                        .filter((slot) => slot.status === "awaiting-verified-asset")
                        .map((slot) => (
                            <p
                                key={slot.id}
                                className="border-t border-dashed border-border-strong pt-4 font-mono text-[0.72rem] text-ink-muted"
                            >
                                Pending media ({slot.id}): {slot.caption}
                            </p>
                        ))}
                </div>
            </section>

            <section className="border-b border-border py-12">
                <h2 className="section-kicker">Capabilities</h2>
                <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
                    {p.features.map((feat) => (
                        <div key={feat.title} className="border-t border-border pt-4">
                            <dt className="font-editorial text-xl font-normal text-ink">{feat.title}</dt>
                            <dd className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                                {feat.summary}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>

            <ProductVisualGallery slots={p.assetSlots} productName={p.name} />

            <section className="grid gap-12 py-12 lg:grid-cols-12">
                <div className="studio-prose lg:col-span-8" dangerouslySetInnerHTML={{ __html: doc.html }} />

                <aside className="space-y-8 border-t border-border pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
                    {relatedOpenWorks.length > 0 ? (
                        <div className="space-y-3">
                            <h2 className="section-kicker">Open Works</h2>
                            <ul className="space-y-3">
                                {relatedOpenWorks.map((w) => (
                                    <li key={w.frontmatter.slug} className="text-sm">
                                        <Link
                                            href={`/open-works/${w.frontmatter.slug}`}
                                            className="font-mono font-medium text-accent hover:underline"
                                        >
                                            {w.frontmatter.name}
                                        </Link>
                                        <p className="mt-0.5 text-xs text-ink-secondary">
                                            {w.frontmatter.summary}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}

                    {relatedArticles.length > 0 ? (
                        <div className="space-y-3">
                            <h2 className="section-kicker">Field Notes</h2>
                            <ul className="space-y-3">
                                {relatedArticles.map((a) => (
                                    <li key={a.frontmatter.slug} className="text-sm">
                                        <Link
                                            href={`/field-notes/${a.frontmatter.slug}`}
                                            className="font-editorial text-base text-ink hover:text-accent hover:underline"
                                        >
                                            {a.frontmatter.title}
                                        </Link>
                                        <p className="mt-0.5 font-mono text-xs text-ink-muted">
                                            {formatDateLong(a.frontmatter.publishedAt)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}

                    {relatedReleases.length > 0 ? (
                        <div className="space-y-3">
                            <h2 className="section-kicker">Releases</h2>
                            <ul className="space-y-3">
                                {relatedReleases.map((r) => (
                                    <li key={r.frontmatter.slug} className="text-sm">
                                        <Link
                                            href={`/changelog#${r.frontmatter.slug}`}
                                            className="text-ink hover:text-accent hover:underline"
                                        >
                                            {r.frontmatter.title}
                                        </Link>
                                        <div className="mt-0.5 font-mono text-xs text-ink-muted">
                                            v{r.frontmatter.version} · {r.frontmatter.date}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                </aside>
            </section>
        </div>
    );
}
