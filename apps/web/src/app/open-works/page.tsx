import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import { OpenWorksCatalog } from "@/features/open-works/OpenWorksCatalog";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Open Works",
    description:
        "Open-source libraries, interoperable protocols, and JSON schemas published by M.F. Miller Supply Co.",
};

export default function OpenWorksPage() {
    const { openWorks } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16 space-y-12">
            <header className="max-w-3xl border-b border-border pb-8">
                <p className="section-kicker">Open Works</p>
                <h1 className="mt-2 font-editorial text-4xl font-medium tracking-tight text-ink">
                    Open-source libraries, protocols, and public specifications.
                </h1>
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                    Shared mathematical libraries, interoperable data formats, and auditable transport layers
                    belong in the open. Commercial sustainability does not require locking away collectively
                    useful infrastructure.
                </p>
            </header>

            <section aria-label="Technical catalog">
                <OpenWorksCatalog items={openWorks.map((doc) => doc.frontmatter)} />
            </section>

            <section className="grid gap-6 md:grid-cols-3">
                {openWorks.map((doc) => {
                    const w = doc.frontmatter;
                    return (
                        <article
                            key={w.slug}
                            className="flex flex-col justify-between rounded-[var(--radius-md)] border border-border bg-surface p-6"
                        >
                            <div className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <Badge tone="neutral">{w.kind}</Badge>
                                    <Badge tone="accent">{w.license}</Badge>
                                </div>
                                <h2 className="font-mono text-lg font-medium text-ink">
                                    <Link
                                        href={`/open-works/${w.slug}`}
                                        className="hover:text-accent hover:underline"
                                    >
                                        {w.name}
                                    </Link>
                                </h2>
                                <p className="text-sm leading-relaxed text-ink-secondary">{w.summary}</p>
                                <ul className="space-y-1.5 pt-1 text-xs text-ink-muted list-disc pl-4">
                                    {w.highlights.map((h) => (
                                        <li key={h}>{h}</li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs">
                                <Link
                                    href={`/open-works/${w.slug}`}
                                    className="font-medium text-accent hover:underline"
                                >
                                    Read specification notes →
                                </Link>
                                <a
                                    href={w.repositoryUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-mono text-ink-muted hover:text-ink"
                                >
                                    GitHub
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                            </div>
                        </article>
                    );
                })}
            </section>
        </div>
    );
}
