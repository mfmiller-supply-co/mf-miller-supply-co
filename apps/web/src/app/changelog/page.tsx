import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import { formatDateLong, getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Changelog",
    description:
        "Cross-product timeline of verified published releases, open-source specifications, and studio milestones from M.F. Miller Supply Co.",
};

export default function ChangelogPage() {
    const { releases } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16 space-y-12">
            <header className="max-w-3xl border-b border-border pb-8">
                <p className="section-kicker">Changelog</p>
                <h1 className="mt-2 font-editorial text-4xl font-medium tracking-tight text-ink">
                    Published releases and studio milestones.
                </h1>
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                    A curated, factual log of meaningful public releases across products, open works, and the
                    studio platform. Raw commit streams and unpublished internal experiments stay off this
                    page.
                </p>
            </header>

            <ol className="space-y-8 border-l border-border pl-6 sm:pl-8">
                {releases.map((doc) => {
                    const r = doc.frontmatter;
                    return (
                        <li
                            key={r.id}
                            id={r.slug}
                            className="relative scroll-mt-24 rounded-[var(--radius-md)] border border-border bg-surface p-6"
                        >
                            <span
                                aria-hidden="true"
                                className="absolute -left-[2.05rem] sm:-left-[2.55rem] top-7 h-3 w-3 rounded-full border-2 border-accent bg-bg"
                            />
                            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted">
                                <time dateTime={r.date}>{formatDateLong(r.date)}</time>
                                <Badge tone="accent">v{r.version}</Badge>
                                <Badge tone="neutral">{r.scope}</Badge>
                            </div>

                            <h2 className="mt-3 font-editorial text-2xl font-medium text-ink">{r.title}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{r.summary}</p>

                            <ul className="mt-4 space-y-1.5 text-sm text-ink-secondary list-disc pl-5">
                                {r.highlights.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>

                            {doc.rawBody ? (
                                <div
                                    className="studio-prose mt-4 border-t border-border pt-4 text-sm"
                                    dangerouslySetInnerHTML={{ __html: doc.html }}
                                />
                            ) : null}

                            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                                {r.productSlug ? (
                                    <Link
                                        href={`/products/${r.productSlug}`}
                                        className="font-mono text-accent hover:underline"
                                    >
                                        Product: {r.productSlug} →
                                    </Link>
                                ) : null}
                                {r.openWorkSlug ? (
                                    <Link
                                        href={`/open-works/${r.openWorkSlug}`}
                                        className="font-mono text-accent hover:underline"
                                    >
                                        Open Work: {r.openWorkSlug} →
                                    </Link>
                                ) : null}
                                {r.experimentSlug ? (
                                    <Link
                                        href={`/lab/${r.experimentSlug}`}
                                        className="font-mono text-accent hover:underline"
                                    >
                                        Lab: {r.experimentSlug} →
                                    </Link>
                                ) : null}
                                {r.externalUrl ? (
                                    <a
                                        href={r.externalUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-mono text-ink-muted hover:text-ink"
                                    >
                                        Repository
                                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </a>
                                ) : null}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
