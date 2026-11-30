import "katex/dist/katex.min.css";

import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/primitives";
import { ArticleActionsBar } from "@/features/field-notes/ArticleActionsBar";
import { buildArticleJsonLd, formatDateLong, getStudioContent } from "@/lib/studio-data";

export function generateStaticParams() {
    const { articles } = getStudioContent();
    return articles.map((a) => ({ slug: a.frontmatter.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const { articles } = getStudioContent();
    const doc = articles.find((a) => a.frontmatter.slug === slug);
    if (!doc) {
        return { title: "Article Not Found" };
    }
    const ogImage = `/og/field-notes-${doc.frontmatter.slug}.png`;
    return {
        title: doc.frontmatter.title,
        description: doc.frontmatter.summary,
        openGraph: {
            type: "article",
            title: doc.frontmatter.title,
            description: doc.frontmatter.summary,
            publishedTime: doc.frontmatter.publishedAt,
            authors: [doc.frontmatter.author],
            images: [
                {
                    url: ogImage,
                    width: 1200,
                    height: 630,
                    alt: doc.frontmatter.title,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: doc.frontmatter.title,
            description: doc.frontmatter.summary,
            images: [ogImage],
        },
    };
}

export default async function FieldNoteArticlePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const content = getStudioContent();
    const doc = content.articles.find((a) => a.frontmatter.slug === slug);
    if (!doc) {
        notFound();
    }

    const a = doc.frontmatter;
    const relatedProducts = content.products.filter((p) => a.relatedProducts.includes(p.frontmatter.slug));
    const relatedExperiments = content.experiments.filter((e) =>
        a.relatedExperiments.includes(e.frontmatter.slug),
    );
    const jsonLd = buildArticleJsonLd(a);

    return (
        <article className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

            <Link
                href="/field-notes"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-ink"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Field Notes
            </Link>

            <header className="mt-6 max-w-3xl space-y-4 border-b border-border pb-8">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted">
                    <Badge tone="neutral">{a.category}</Badge>
                    <time dateTime={a.publishedAt}>{formatDateLong(a.publishedAt)}</time>
                    <span>·</span>
                    <span>{a.author}</span>
                    <span>·</span>
                    <span>{doc.readingTimeMinutes} min read</span>
                </div>

                <h1 className="font-editorial text-4xl font-medium leading-tight tracking-tight text-ink sm:text-[2.75rem]">
                    {a.title}
                </h1>
                <p className="font-editorial text-xl italic text-ink-secondary">{a.subtitle}</p>

                <div className="pt-2">
                    <ArticleActionsBar slug={a.slug} />
                </div>
            </header>

            <div className="mt-10 grid gap-12 lg:grid-cols-12">
                <div className="studio-prose lg:col-span-8" dangerouslySetInnerHTML={{ __html: doc.html }} />

                <aside className="space-y-6 lg:col-span-4">
                    {doc.headings.length > 0 ? (
                        <nav
                            aria-label="Table of contents"
                            className="sticky top-24 rounded-[var(--radius-md)] border border-border bg-surface p-5"
                        >
                            <h2 className="section-kicker mb-3">Contents</h2>
                            <ol className="space-y-2 text-xs">
                                {doc.headings.map((h) => (
                                    <li key={h.id} className={h.depth === 3 ? "pl-3" : ""}>
                                        <a
                                            href={`#${h.id}`}
                                            className="text-ink-secondary hover:text-accent hover:underline"
                                        >
                                            {h.text}
                                        </a>
                                    </li>
                                ))}
                            </ol>

                            {relatedProducts.length > 0 || relatedExperiments.length > 0 ? (
                                <div className="mt-5 border-t border-border pt-4 space-y-2">
                                    <h3 className="section-kicker">Referenced Works</h3>
                                    <ul className="space-y-1.5 text-xs">
                                        {relatedProducts.map((p) => (
                                            <li key={p.frontmatter.slug}>
                                                <Link
                                                    href={`/products/${p.frontmatter.slug}`}
                                                    className="font-medium text-accent hover:underline"
                                                >
                                                    Product: {p.frontmatter.name}
                                                </Link>
                                            </li>
                                        ))}
                                        {relatedExperiments.map((e) => (
                                            <li key={e.frontmatter.slug}>
                                                <Link
                                                    href={`/lab/${e.frontmatter.slug}`}
                                                    className="font-medium text-accent hover:underline"
                                                >
                                                    Lab: {e.frontmatter.title}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ) : null}
                        </nav>
                    ) : null}
                </aside>
            </div>
        </article>
    );
}
