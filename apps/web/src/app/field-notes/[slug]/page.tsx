import "katex/dist/katex.min.css";

import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/primitives";
import { ArticleActionsBar } from "@/features/field-notes/ArticleActionsBar";
import { ArticleContentsRail, type ReferencedWorkLink } from "@/features/field-notes/ArticleContentsRail";
import { ArticleImageLightbox } from "@/features/field-notes/ArticleImageLightbox";
import { ArticleReactions } from "@/features/field-notes/ArticleReactions";
import { ReadingProgressHud } from "@/features/field-notes/ReadingProgressHud";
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
            ...(doc.frontmatter.updatedAt ? { modifiedTime: doc.frontmatter.updatedAt } : {}),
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
    const referencedWorks: ReferencedWorkLink[] = [
        ...relatedProducts.map((p) => ({
            href: `/products/${p.frontmatter.slug}`,
            label: `Product: ${p.frontmatter.name}`,
        })),
        ...relatedExperiments.map((e) => ({
            href: `/lab/${e.frontmatter.slug}`,
            label: `Lab: ${e.frontmatter.title}`,
        })),
    ];
    const jsonLd = buildArticleJsonLd(a);

    return (
        <article className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14">
            <ReadingProgressHud
                key={`hud-${a.slug}`}
                slug={a.slug}
                title={a.title}
                summary={a.summary}
                readingTimeMinutes={doc.readingTimeMinutes}
                headings={doc.headings}
            />
            <ArticleImageLightbox key={`lightbox-${a.slug}`} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

            <Link
                href="/field-notes"
                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-ink sm:min-h-0"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Field Notes
            </Link>

            <header className="glass-panel mt-4 rounded-2xl p-6 sm:mt-6 sm:p-8">
                <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                    <div className="space-y-4 lg:col-span-8">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted">
                            <Badge tone="neutral">{a.category}</Badge>
                            <time dateTime={a.publishedAt}>{formatDateLong(a.publishedAt)}</time>
                            {a.updatedAt ? (
                                <>
                                    <span>·</span>
                                    <span className="text-copper" data-testid="article-updated-badge">
                                        Edited{" "}
                                        <time dateTime={a.updatedAt}>{formatDateLong(a.updatedAt)}</time>
                                    </span>
                                </>
                            ) : null}
                            <span>·</span>
                            <span>{a.author}</span>
                            <span>·</span>
                            <span>{doc.readingTimeMinutes} min read</span>
                        </div>

                        <h1 className="font-editorial text-3xl font-medium leading-tight tracking-tight text-ink sm:text-[2.75rem]">
                            {a.title}
                        </h1>
                        <p className="font-editorial text-lg italic text-ink-secondary sm:text-xl">
                            {a.subtitle}
                        </p>

                        <div className="pt-2">
                            <ArticleActionsBar slug={a.slug} title={a.title} summary={a.summary} />
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 border-t border-border/80 pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
                        <div className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-copper">
                            Field Note Dossier
                        </div>
                        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 font-mono text-xs">
                            <div>
                                <dt className="text-[0.65rem] uppercase tracking-wider text-ink-muted">
                                    Length
                                </dt>
                                <dd className="mt-0.5 tabular-nums text-ink">
                                    {doc.wordCount.toLocaleString("en-US")} words
                                </dd>
                            </div>
                            <div>
                                <dt className="text-[0.65rem] uppercase tracking-wider text-ink-muted">
                                    Sections
                                </dt>
                                <dd className="mt-0.5 tabular-nums text-ink">{doc.headings.length}</dd>
                            </div>
                        </dl>
                        {a.updatedAt && a.revisionNote ? (
                            <p
                                data-testid="article-revision-note"
                                className="border-t border-border/70 pt-2.5 text-xs leading-relaxed text-ink-secondary"
                            >
                                <span className="font-mono text-[0.65rem] uppercase tracking-wider text-copper">
                                    Revision ·{" "}
                                </span>
                                {a.revisionNote}
                            </p>
                        ) : null}
                        {a.tags.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {a.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded border border-border bg-bg px-2 py-0.5 font-mono text-[0.65rem] text-ink-muted"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        ) : null}
                    </div>
                </div>
            </header>

            {doc.headings.length > 0 ? (
                <details className="mt-6 rounded-[var(--radius-sm)] border border-border bg-surface lg:hidden">
                    <summary className="flex min-h-[44px] cursor-pointer items-center justify-between px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-ink-secondary">
                        <span>Contents ({doc.headings.length})</span>
                        <span className="text-ink-muted">Jump to section</span>
                    </summary>
                    <ol className="space-y-1 border-t border-border px-4 py-3 text-sm">
                        {doc.headings.map((h) => (
                            <li key={h.id} className={h.depth === 3 ? "pl-3" : ""}>
                                <a
                                    href={`#${h.id}`}
                                    className="inline-flex min-h-[36px] items-center text-ink-secondary hover:text-accent hover:underline"
                                >
                                    {h.text}
                                </a>
                            </li>
                        ))}
                    </ol>
                </details>
            ) : null}

            <div className="mt-8 grid gap-10 sm:mt-10 lg:grid-cols-12 lg:gap-12">
                <div className="min-w-0 lg:col-span-8">
                    <div
                        data-article-body="true"
                        className="studio-prose min-w-0"
                        dangerouslySetInnerHTML={{ __html: doc.html }}
                    />
                    <ArticleReactions key={`reactions-${a.slug}`} slug={a.slug} />

                    {referencedWorks.length > 0 ? (
                        <div className="mt-8 rounded-2xl border border-border bg-surface p-5 lg:hidden">
                            <h2 className="section-kicker mb-3">Referenced Works</h2>
                            <ul className="space-y-2 text-sm">
                                {referencedWorks.map((work) => (
                                    <li key={work.href}>
                                        <Link
                                            href={work.href}
                                            className="font-medium text-accent hover:underline"
                                        >
                                            {work.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                </div>

                <aside className="hidden min-w-0 lg:block lg:col-span-4">
                    <ArticleContentsRail
                        headings={doc.headings}
                        wordCount={doc.wordCount}
                        readingTimeMinutes={doc.readingTimeMinutes}
                        referencedWorks={referencedWorks}
                    />
                </aside>
            </div>
        </article>
    );
}
