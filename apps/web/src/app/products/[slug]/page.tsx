import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductArchitecturePlate } from "@/components/studio/ArchitecturePlates";
import { Badge, Button } from "@/components/ui/primitives";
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
    return {
        title: doc.frontmatter.name,
        description: doc.frontmatter.description,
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
                className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-ink"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Products
            </Link>

            <header className="mt-6 grid gap-8 border-b border-border pb-10 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={p.lifecycleStatus === "personal-infrastructure" ? "copper" : "accent"}>
                            {formatLifecycleLabel(p.lifecycleStatus)}
                        </Badge>
                        <span className="font-mono text-xs text-ink-muted">
                            Last verified {p.lastVerifiedAt}
                        </span>
                    </div>

                    <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink sm:text-5xl">
                        {p.name}
                    </h1>
                    <p className="font-editorial text-xl italic text-ink-secondary">{p.tagline}</p>
                    <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">{p.description}</p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        {p.website ? (
                            <Button asChild variant="primary" size="md">
                                <a href={p.website} target="_blank" rel="noopener noreferrer">
                                    Visit {p.website.replace(/^https?:\/\//, "")}
                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            </Button>
                        ) : null}
                        {p.documentationUrl ? (
                            <Button asChild variant="secondary" size="md">
                                <a href={p.documentationUrl} target="_blank" rel="noopener noreferrer">
                                    How it works
                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            </Button>
                        ) : null}
                        {relatedExperiments.map((exp) => (
                            <Button key={exp.frontmatter.slug} asChild variant="secondary" size="md">
                                <Link href={`/lab/${exp.frontmatter.slug}`}>
                                    Try {exp.frontmatter.title}
                                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                            </Button>
                        ))}
                    </div>
                </div>

                <aside className="rounded-[var(--radius-md)] border border-border bg-surface p-5 lg:col-span-5 space-y-4">
                    <h2 className="section-kicker">Product Specification</h2>
                    <dl className="space-y-3 text-sm">
                        <div className="border-b border-border/70 pb-2.5">
                            <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Platforms</dt>
                            <dd className="mt-1 text-ink">{p.platforms.join(" · ")}</dd>
                        </div>
                        <div className="border-b border-border/70 pb-2.5">
                            <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">
                                Lifecycle Status
                            </dt>
                            <dd className="mt-1 text-ink-secondary">{p.lifecycleNote}</dd>
                        </div>
                        <div className="border-b border-border/70 pb-2.5">
                            <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">
                                Licensing Boundary
                            </dt>
                            <dd className="mt-1 text-ink-secondary">{p.licensing}</dd>
                        </div>
                        {p.publicRepositories.length > 0 ? (
                            <div>
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">
                                    Public Open-Source Components
                                </dt>
                                <dd className="mt-1.5 flex flex-wrap gap-2">
                                    {p.publicRepositories.map((repo) => (
                                        <a
                                            key={repo.url}
                                            href={repo.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 rounded-[var(--radius-xs)] border border-border bg-bg px-2 py-1 font-mono text-xs text-accent hover:underline"
                                        >
                                            {repo.label}
                                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                        </a>
                                    ))}
                                </dd>
                            </div>
                        ) : null}
                    </dl>
                </aside>
            </header>

            {/* Architecture Plate & Explicit Asset Slots */}
            <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                    <ProductArchitecturePlate accentTheme={p.accentTheme} />
                </div>
                <div className="space-y-4 lg:col-span-5">
                    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5 space-y-2">
                        <h2 className="section-kicker">The Problem It Solves</h2>
                        <p className="text-sm leading-relaxed text-ink-secondary">{p.problemStatement}</p>
                    </div>
                    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5 space-y-2">
                        <h2 className="section-kicker">Intended Audience</h2>
                        <p className="text-sm leading-relaxed text-ink-secondary">{p.audience}</p>
                    </div>
                    {p.assetSlots
                        .filter((slot) => slot.status === "awaiting-verified-asset")
                        .map((slot) => (
                            <div
                                key={slot.id}
                                className="rounded-[var(--radius-sm)] border border-dashed border-border-strong bg-bg/60 px-4 py-3 text-xs text-ink-muted"
                            >
                                <span className="font-mono uppercase text-[0.68rem]">
                                    Verified Media Slot · {slot.id}
                                </span>
                                <p className="mt-1">
                                    {slot.caption} Reserved for real, verified captures—no fabricated mockups
                                    are displayed.
                                </p>
                            </div>
                        ))}
                </div>
            </section>

            {/* Key Capabilities */}
            <section className="border-b border-border py-10">
                <p className="section-kicker">Capabilities</p>
                <h2 className="mt-1.5 font-editorial text-2xl font-medium text-ink">Core Functionality</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {p.features.map((feat) => (
                        <div
                            key={feat.title}
                            className="rounded-[var(--radius-md)] border border-border bg-surface p-5"
                        >
                            <h3 className="text-base font-semibold text-ink">{feat.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{feat.summary}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Engineering Narrative & Related Studio Records */}
            <section className="grid gap-10 py-10 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-6">
                    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5">
                        <h2 className="section-kicker">Engineering Architecture</h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                            {p.engineeringSummary}
                        </p>
                    </div>
                    <div className="studio-prose" dangerouslySetInnerHTML={{ __html: doc.html }} />
                </div>

                <aside className="space-y-6 lg:col-span-5">
                    {relatedOpenWorks.length > 0 ? (
                        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5 space-y-3">
                            <h2 className="section-kicker">Related Open Works</h2>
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
                        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5 space-y-3">
                            <h2 className="section-kicker">Related Field Notes</h2>
                            <ul className="space-y-3">
                                {relatedArticles.map((a) => (
                                    <li key={a.frontmatter.slug} className="text-sm">
                                        <Link
                                            href={`/field-notes/${a.frontmatter.slug}`}
                                            className="font-editorial text-base font-medium text-ink hover:text-accent hover:underline"
                                        >
                                            {a.frontmatter.title}
                                        </Link>
                                        <p className="mt-0.5 text-xs text-ink-muted">
                                            {formatDateLong(a.frontmatter.publishedAt)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}

                    {relatedReleases.length > 0 ? (
                        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5 space-y-3">
                            <h2 className="section-kicker">Published Releases</h2>
                            <ul className="space-y-3">
                                {relatedReleases.map((r) => (
                                    <li key={r.frontmatter.slug} className="text-sm">
                                        <Link
                                            href={`/changelog#${r.frontmatter.slug}`}
                                            className="font-medium text-ink hover:text-accent hover:underline"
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
