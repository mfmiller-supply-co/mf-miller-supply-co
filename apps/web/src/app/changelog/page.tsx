import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { formatDateLong, getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Changelog",
    description:
        "Cross-product timeline of verified published releases, open-source specifications, and studio milestones from M.F. Miller Supply Co.",
};

export default function ChangelogPage() {
    const { releases } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="07 / Changelog"
                title="Published releases."
                description={
                    <>
                        A factual log of public releases across products, open specifications, and the studio
                        platform. Subscribe via{" "}
                        <a href="/changelog/rss.xml" className="text-accent underline underline-offset-3">
                            Changelog RSS
                        </a>{" "}
                        or{" "}
                        <a href="/feed.json" className="text-accent underline underline-offset-3">
                            JSON Feed
                        </a>
                        .
                    </>
                }
                metaLabel="Releases"
                metaValue={`${releases.length} Published Releases`}
            />

            <ol className="heritage-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                {releases.map((doc) => {
                    const r = doc.frontmatter;
                    return (
                        <li
                            key={r.id}
                            id={r.slug}
                            className="heritage-cell grid scroll-mt-24 gap-6 p-6 sm:p-8 lg:grid-cols-12"
                        >
                            <div className="lg:col-span-3 space-y-1.5 font-mono text-xs text-ink-muted">
                                <span className="inline-flex rounded border border-copper-border bg-copper-soft px-2 py-0.5 text-[0.68rem] uppercase tracking-[0.12em] text-copper">
                                    v{r.version}
                                </span>
                                <time dateTime={r.date} className="block pt-1 text-ink">
                                    {formatDateLong(r.date)}
                                </time>
                                <div className="uppercase">{r.scope}</div>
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
