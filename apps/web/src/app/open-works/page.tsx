import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { OpenWorkChipCard } from "@/components/studio/SupplyModules";
import { OpenWorksCatalog } from "@/features/open-works/OpenWorksCatalog";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Open Works",
    description:
        "Open-source tools, libraries, interoperable protocols, and JSON schemas published by M.F. Miller Supply Co.",
};

export default function OpenWorksPage() {
    const { openWorks } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="02 / Open Works"
                title="Open-source tools, libraries, protocols, and schemas."
                description="Self-hosted infrastructure, developer tools, shared math, interoperable data formats, and zero-knowledge networking layers published under permissive licenses."
                metaLabel="Open Source"
                metaValue={`${openWorks.length} MIT / Apache-2.0 Repos`}
            />

            <section aria-label="Open component modules">
                <div className="heritage-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] md:grid-cols-2">
                    {openWorks.map((doc, idx) => (
                        <OpenWorkChipCard key={doc.frontmatter.slug} work={doc.frontmatter} index={idx} />
                    ))}
                </div>
            </section>

            <section aria-label="Technical catalog">
                <OpenWorksCatalog items={openWorks.map((doc) => doc.frontmatter)} />
            </section>

            <section className="divide-y divide-border border-y border-border">
                {openWorks.map((doc) => {
                    const w = doc.frontmatter;
                    return (
                        <article key={w.slug} className="grid gap-6 py-8 lg:grid-cols-12">
                            <div className="lg:col-span-4 space-y-2">
                                <h2 className="font-mono text-lg font-medium text-ink">
                                    <Link
                                        href={`/open-works/${w.slug}`}
                                        className="hover:text-accent hover:underline"
                                    >
                                        {w.name}
                                    </Link>
                                </h2>
                                <p className="font-mono text-xs uppercase text-ink-muted">
                                    {w.kind} · {w.license} · {w.languages.join(", ")}
                                </p>
                                <div className="flex items-center gap-5 pt-1 text-sm sm:text-xs">
                                    <Link
                                        href={`/open-works/${w.slug}`}
                                        className="inline-flex min-h-[44px] items-center font-medium text-ink underline underline-offset-4 hover:text-accent sm:min-h-0"
                                    >
                                        Notes →
                                    </Link>
                                    <a
                                        href={w.repositoryUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-[44px] items-center gap-1 font-mono text-accent hover:underline sm:min-h-0"
                                    >
                                        GitHub
                                        <ArrowUpRight
                                            className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                                            aria-hidden="true"
                                        />
                                    </a>
                                </div>
                            </div>

                            <div className="space-y-3 lg:col-span-8">
                                <p className="text-base leading-relaxed text-ink-secondary sm:text-sm">
                                    {w.summary}
                                </p>
                                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-muted sm:space-y-1.5 sm:text-xs">
                                    {w.highlights.map((h) => (
                                        <li key={h}>{h}</li>
                                    ))}
                                </ul>
                            </div>
                        </article>
                    );
                })}
            </section>
        </div>
    );
}
