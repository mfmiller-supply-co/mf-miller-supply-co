import "katex/dist/katex.min.css";

import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/primitives";
import { LocalFirstSyncLab } from "@/features/lab/LocalFirstSyncLab";
import { ShotDispersionExplorer } from "@/features/lab/ShotDispersionExplorer";
import { getStudioContent } from "@/lib/studio-data";

export function generateStaticParams() {
    const { experiments } = getStudioContent();
    return experiments.map((e) => ({ slug: e.frontmatter.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const { experiments } = getStudioContent();
    const doc = experiments.find((e) => e.frontmatter.slug === slug);
    if (!doc) {
        return { title: "Experiment Not Found" };
    }
    const ogImage = `/og/lab-${doc.frontmatter.slug}.png`;
    return {
        title: `${doc.frontmatter.title} — Lab`,
        description: doc.frontmatter.summary,
        openGraph: {
            type: "website",
            title: `${doc.frontmatter.title} — Interactive Lab`,
            description: doc.frontmatter.summary,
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
            title: `${doc.frontmatter.title} — Interactive Lab`,
            description: doc.frontmatter.summary,
            images: [ogImage],
        },
    };
}

export default async function ExperimentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const content = getStudioContent();
    const doc = content.experiments.find((e) => e.frontmatter.slug === slug);
    if (!doc) {
        notFound();
    }

    const e = doc.frontmatter;
    const relatedProduct = e.relatedProduct
        ? content.products.find((p) => p.frontmatter.slug === e.relatedProduct)
        : undefined;

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <div>
                <Link
                    href="/lab"
                    className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-ink sm:min-h-0"
                >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Back to Interactive Lab
                </Link>

                <header className="counter-brackets counter-scanlines mt-4 max-w-4xl space-y-3 rounded-xl border border-border bg-surface/85 p-6 sm:mt-5 sm:p-7">
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="accent">{e.runtime}</Badge>
                        {e.sourceCrates.map((crate) => (
                            <Badge key={crate} tone="neutral">
                                {crate}
                            </Badge>
                        ))}
                    </div>
                    <h1 className="font-editorial text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                        {e.title}
                    </h1>
                    <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">{e.subtitle}</p>
                </header>
            </div>

            <noscript>
                <div className="rounded-[var(--radius-md)] border border-copper-border bg-copper-soft p-4 text-sm text-copper">
                    JavaScript and WebAssembly are required to run the interactive solver. The full
                    mathematical derivation and source crate breakdown remain readable below.
                </div>
            </noscript>

            {e.demoKey === "shot-dispersion-explorer" ? (
                <ShotDispersionExplorer />
            ) : e.demoKey === "local-first-sync" ? (
                <LocalFirstSyncLab />
            ) : null}

            <section className="grid gap-10 border-t border-border pt-10 lg:grid-cols-12">
                <div
                    className="studio-prose min-w-0 lg:col-span-8"
                    dangerouslySetInnerHTML={{ __html: doc.html }}
                />

                <aside className="min-w-0 space-y-5 lg:col-span-4">
                    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5 space-y-3">
                        <h2 className="section-kicker">Model &amp; Licensing Boundary</h2>
                        <p className="text-xs leading-relaxed text-ink-secondary">{e.modelDisclaimer}</p>
                        <p className="text-xs leading-relaxed text-ink-muted">
                            All WebAssembly binaries delivered to the browser are intentionally public
                            educational implementations compiled from the studio Cargo workspace.
                        </p>
                    </div>

                    {relatedProduct ? (
                        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5 space-y-2">
                            <h2 className="section-kicker">Inspired By</h2>
                            <Link
                                href={`/products/${relatedProduct.frontmatter.slug}`}
                                className="font-editorial text-xl font-medium text-ink hover:text-accent hover:underline"
                            >
                                {relatedProduct.frontmatter.name}
                            </Link>
                            <p className="text-xs text-ink-secondary">{relatedProduct.frontmatter.tagline}</p>
                        </div>
                    ) : null}
                </aside>
            </section>
        </div>
    );
}
