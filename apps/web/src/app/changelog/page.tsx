import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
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
                <h1 className="mt-2 font-editorial text-4xl font-normal tracking-[-0.025em] text-ink sm:text-5xl">
                    Published releases.
                </h1>
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                    A factual log of public releases across products, open specifications, and the studio
                    platform.
                </p>
            </header>

            <ol className="divide-y divide-border border-b border-border">
                {releases.map((doc) => {
                    const r = doc.frontmatter;
                    return (
                        <li key={r.id} id={r.slug} className="grid scroll-mt-24 gap-6 py-10 lg:grid-cols-12">
                            <div className="lg:col-span-3 space-y-1 font-mono text-xs text-ink-muted">
                                <time dateTime={r.date} className="block text-ink">
                                    {formatDateLong(r.date)}
                                </time>
                                <div>
                                    v{r.version} · {r.scope}
                                </div>
                            </div>

                            <div className="lg:col-span-9 space-y-4">
                                <h2 className="font-editorial text-2xl font-normal text-ink sm:text-3xl">
                                    {r.title}
                                </h2>
                                <p className="max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-sm">
                                    {r.summary}
                                </p>

                                <ul className="list-disc space-y-2 pl-5 text-base text-ink-secondary sm:space-y-1.5 sm:text-sm">
                                    {r.highlights.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>

                                {doc.rawBody ? (
                                    <div
                                        className="studio-prose pt-2 text-sm"
                                        dangerouslySetInnerHTML={{ __html: doc.html }}
                                    />
                                ) : null}

                                <div className="flex flex-wrap items-center gap-5 pt-2 font-mono text-xs">
                                    {r.productSlug ? (
                                        <Link
                                            href={`/products/${r.productSlug}`}
                                            className="text-accent hover:underline"
                                        >
                                            Product: {r.productSlug} →
                                        </Link>
                                    ) : null}
                                    {r.openWorkSlug ? (
                                        <Link
                                            href={`/open-works/${r.openWorkSlug}`}
                                            className="text-accent hover:underline"
                                        >
                                            Open Work: {r.openWorkSlug} →
                                        </Link>
                                    ) : null}
                                    {r.experimentSlug ? (
                                        <Link
                                            href={`/lab/${r.experimentSlug}`}
                                            className="text-accent hover:underline"
                                        >
                                            Lab: {r.experimentSlug} →
                                        </Link>
                                    ) : null}
                                    {r.externalUrl ? (
                                        <a
                                            href={r.externalUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-ink-muted hover:text-ink"
                                        >
                                            GitHub
                                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                        </a>
                                    ) : null}
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
